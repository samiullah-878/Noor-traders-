// bacha.js — v2.218.0: 👶 BACHON KE PHONE (sirf malik). Malik 9 Nov 2026: "ghar par bachon ke mobile — roz 1:20 · TikTok / Shorts / social /
//   Play Store / Settings band · Phone · WhatsApp · Maps · Calendar · Alarm · Gemini · ChatGPT hamesha · time khatam = popup + patli awaaz ·
//   MacroDroid chhupa · uninstall papa ki ijazat se · app mein screen: kis ne kitna dekha, kitna bacha · ek command se sab phones".
// Raasta: bache ke phone ka EK MacroDroid macro (bacha/bacha.macro — PUBLIC, chaabi nahi) → pehli dafa CODE likho → har 5 min bachaCfg/<code>
//   (yahan ke qaide) parhta, har 10 min bachaUse {k,d,p} likhta. Yeh screen sirf parhti / qaide likhti hai. AI NAHI.
//   Qaide string mein (Firestore REST se macro ko seedhe parhne ke liye): lim · add+addU (aaj ka zyada, epoch tak) · papa (epoch tak sab khula) ·
//   stop (epoch tak band) · allow / block (",pkg,pkg,"). DEF_ALLOW / DEF_BLOCK = bacha/build_macro.py ke ALLOW / BLOCK jaisa — ek badlo to doosra bhi.
// v2.220.0 📱 AMI KA PHONE (malik: "TikTok 2 ghante · Facebook 40 min · YouTube 1 ghanta · Shorts / games / Play Store band · Settings khuli ·
//   uninstall nahi · alag macro, app se link"): doc kind 'ami' — tkL fbL ytL (roz ki hadd) · tkX fbX ytX + xU (aaj ka zyada, epoch tak) · papa ·
//   block. Alag macro bacha/ami.macro (bacha/build_ami.py) — AMI_BLOCK = build_ami.py ka BLOCK (ek badlo to doosra bhi). Data wahi bachaUse.
// v2.432.0 🔄 KHUD UPDATE (malik 2 Dec: "bachon ke phone par sab auto · macro ka link app mein · aik click se changing · 2-4 minute"):
//   macro har 3 min qaide + GitHub ki kv.txt / av.txt dekhta hai — naya version = khud lag jata (link dobara nahi). Phone data mein mv (version) +
//   ug (nateeja: okN · e2 All files access · e4/e5 macro nahi mila · e6 code nahi · e9 ghalti) bhejta hai → card par ✅ / ⏳ / ⚠️.
//   🔄 Abhi update = bachaCfg.upf (waqt) → phone agle 3 min mein zabardasti naya version. 📲 Link + code = setup khirki (WhatsApp / copy).
// v2.433.0 📡 LIVE (malik: "2-3 minute mein data · jo apps use kar raha hai aur kitna time reh gaya · MacroDroid uninstall na ho, Play Store
//   khula ho tab bhi"): phone har 3 min bachaLive/<code> {k, p} likhta hai (screen band ho tab bhi) → yahan onSnapshot (khirki khuli ho tab tak) →
//   view() = bachaUse ke minute + live ka gina / hadd / screen / saamne ki app / abhi tak na bheji minute-log. 🟢 7 min · 🟡 30 min · ⚫ band / net nahi.
//   Uninstall: setup mein Device admin (pakka) + macro ka Play Store guard (log U).
// v2.434.0 🔑 PIN (malik: "Papa mode khatam kar do — samajh nahi aata, timer theek hai · MacroDroid par code laga do, bacha na khol sake, bina WiFi ke bhi"):
//   Papa mode poora HATA (button / badge / setup ka 30 min; load par jo laga ho foran 0). Ab MacroDroid (aur bachon ke phone par band Settings)
//   kholte hi phone PIN maangta hai. App sirf SHA-256('ntbk:' + PIN) = pinH har phone doc mein likhti hai (PIN khud kahin save nahi);
//   jaanch phone par (internet nahi chahiye). Sahi PIN = 10 min sab khula, phone lock = phir band; 5 ghalat = 10 min ruko. Card par 'P' / 'K'.
// v2.437.0: waqt ab ALAG droid (bacha/waqt.macro, khud update se lagta hai) — main macro wapas v4 jaisa.
// v2.435.0 🕐 Phone ka waqt (malik: "jab se le kar kab tak mobile use kar sake" + OK): ⚙️ Bachon ke qaide → wf / wt (din ke minute, sab bachon
//   par ek; dono '0' = poora din, default). Phone (VER 5) apni ghari se dekhta hai (internet nahi) — bahar = sirf ✅ hamesha wali apps, 10 min pehle yaad.
//   Card par 🕐 chip + abhi bahar ho to ⏰ Waqt band. Ami ka phone is mein nahi.
// v2.577.0 ⏱ APNA TIME + 🎬 SHORTS (malik 26 Dec: "TikTok Facebook ka time add karne ka chip · YouTube ka bhi · Shorts on / off ka bhi" + OK): khule
//   card par 4 chip, har bache ke apne. bachaCfg: axv '1' (yeh khane likhe hain) · tkL fbL ytL ('0' = ⚙️ qaide wali list · '1' = band · 5+ = roz ke
//   minute · 999 = kul time jitna) · tkX fbX ytX + xU (sirf aaj zyada) · shO '1' = Shorts khule. Kul time ke ANDAR ginta hai. Macro v14 (build_macro.py OWN).
// v2.578.0 📸 INSTAGRAM + 💬 SIRF CHAT (malik 26 Dec: "Instagram ka bhi time ho · only chat chal sake" + OK): do aur chip. bachaCfg: ixv '1' (Instagram ke
//   khane likhe hain) · igL igX (TikTok jaisa) · igC '1' = sirf chat (default ON; Reels / Home / Search / Story / Profile = phone khud wapas chat par),
//   '0' = poora Instagram. Macro v15 (ig_block). Phone na-pehchani screen ke sirf VIEW ID (chat ka matn kabhi nahi) 'iu' mein bhejta — card par 🩺 line.
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
export const MACRO_URL = 'https://samiullah-878.github.io/Noor-traders-/bacha/bacha.macro';
export const DEF_LIM = 80;
export const AMI_URL = 'https://samiullah-878.github.io/Noor-traders-/bacha/ami.macro';
export const AMI_LIM = { tk: 120, fb: 40, yt: 60 };
const VER_URL = { kid: 'https://samiullah-878.github.io/Noor-traders-/bacha/kv.txt', ami: 'https://samiullah-878.github.io/Noor-traders-/bacha/av.txt' };
let LATEST = {};
async function latest() { for (const k of ['kid', 'ami']) { try { const t = await (await fetch(VER_URL[k] + '?t=' + Date.now(), { cache: 'no-store' })).text(); const n = parseInt(t, 10); if (n > 0) LATEST[k] = n; } catch {} } }
export const AMI_APPS = [['tk', '🎵', 'TikTok', ["com.zhiliaoapp.musically", "com.ss.android.ugc.trill", "com.zhiliaoapp.musically.go", "com.ss.android.ugc.aweme"]], ['fb', '📘', 'Facebook', ["com.facebook.katana", "com.facebook.lite"]], ['yt', '▶️', 'YouTube', ["com.google.android.youtube"]]];
export const OWN_APPS = [...AMI_APPS, ['ig', '📸', 'Instagram', ["com.instagram.android", "com.instagram.lite"]]];   // bachon ke card ke chip (Ami ke phone par Instagram ka hissa nahi)
export const AMI_BLOCK = ["com.dts.freefireth", "com.dts.freefiremax", "com.tencent.ig", "com.pubg.imobile", "com.pubg.krmobile", "com.roblox.client", "com.mojang.minecraftpe", "com.king.candycrushsaga", "com.king.candycrushsodasaga", "com.kiloo.subwaysurf", "com.ludo.king", "com.miniclip.eightballpool", "com.miniclip.carrom", "com.supercell.clashofclans", "com.supercell.clashroyale", "com.supercell.brawlstars", "com.activision.callofduty.shooter", "com.imangi.templerun2", "com.outfit7.mytalkingtom2", "com.outfit7.mytalkingangelafree", "com.fingersoft.hillclimb", "com.nianticlabs.pokemongo", "com.innersloth.spacemafia", "com.playrix.township", "com.playrix.homescapes", "com.playrix.gardenscapes", "com.ea.gp.fifamobile", "com.gameloft.android.ANMP.GloftA9HM", "com.android.vending", "com.sec.android.app.samsungapps", "com.xiaomi.mipicks", "com.heytap.market", "com.bbk.appstore", "com.huawei.appmarket", "com.google.android.packageinstaller", "com.android.packageinstaller", "com.miui.packageinstaller", "com.samsung.android.packageinstaller", "com.arlosoft.macrodroid"];
export const DEF_ALLOW = ['com.google.android.dialer', 'com.android.dialer', 'com.samsung.android.dialer', 'com.android.contacts', 'com.google.android.contacts',
  'com.samsung.android.app.contacts', 'com.android.phone', 'com.android.server.telecom', 'com.android.incallui', 'com.samsung.android.incallui',
  'com.android.systemui', 'com.whatsapp', 'com.whatsapp.w4b', 'com.google.android.apps.maps',
  'com.google.android.calendar', 'com.samsung.android.calendar', 'com.android.calendar',
  'com.google.android.deskclock', 'com.sec.android.app.clockpackage', 'com.android.deskclock', 'com.android.alarmclock', 'com.transsion.deskclock',
  'com.google.android.apps.messaging', 'com.samsung.android.messaging', 'com.android.mms',
  'com.google.android.apps.bard', 'com.openai.chatgpt', 'com.google.android.permissioncontroller', 'com.android.permissioncontroller'];
export const DEF_BLOCK = ['com.zhiliaoapp.musically', 'com.ss.android.ugc.trill', 'com.zhiliaoapp.musically.go', 'com.ss.android.ugc.aweme',
  'com.facebook.katana', 'com.facebook.lite', 'com.facebook.orca', 'com.facebook.mlite', 'com.instagram.android', 'com.instagram.lite',
  'com.instagram.barcelona', 'com.snapchat.android', 'com.twitter.android', 'com.pinterest', 'com.reddit.frontpage', 'video.like',
  'com.kwai.video', 'com.kwai.bulldog', 'sg.bigo.live', 'com.imo.android.imoim', 'org.telegram.messenger', 'com.discord',
  'com.android.vending', 'com.sec.android.app.samsungapps', 'com.xiaomi.mipicks', 'com.heytap.market', 'com.bbk.appstore', 'com.huawei.appmarket',
  'com.android.settings', 'com.miui.securitycenter', 'com.arlosoft.macrodroid',
  'com.google.android.packageinstaller', 'com.android.packageinstaller', 'com.miui.packageinstaller', 'com.samsung.android.packageinstaller'];
// Jaani pehchani apps — ⚙️ Qaide mein ek chip = teen haalat (✅ hamesha · ⏱ time mein · ⛔ band)
export const KNOWN = [
  ['📞', 'Phone / Contacts', ['com.google.android.dialer', 'com.android.dialer', 'com.samsung.android.dialer', 'com.android.contacts', 'com.google.android.contacts', 'com.samsung.android.app.contacts', 'com.android.phone', 'com.android.server.telecom', 'com.android.incallui', 'com.samsung.android.incallui']],
  ['💬', 'WhatsApp', ['com.whatsapp', 'com.whatsapp.w4b']], ['🗺', 'Maps', ['com.google.android.apps.maps']],
  ['📅', 'Calendar', ['com.google.android.calendar', 'com.samsung.android.calendar', 'com.android.calendar']],
  ['⏰', 'Alarm / Ghari', ['com.google.android.deskclock', 'com.sec.android.app.clockpackage', 'com.android.deskclock', 'com.android.alarmclock', 'com.transsion.deskclock']],
  ['✉️', 'Messages (SMS)', ['com.google.android.apps.messaging', 'com.samsung.android.messaging', 'com.android.mms']],
  ['✨', 'Gemini', ['com.google.android.apps.bard']], ['🔎', 'Google app (Gemini isi mein chalti hai)', ['com.google.android.googlequicksearchbox']], ['🤖', 'ChatGPT', ['com.openai.chatgpt']],   // v2.455.0: Android par Gemini Google app ke andar khulti hai
  ['▶️', 'YouTube', ['com.google.android.youtube']], ['🧒', 'YouTube Kids', ['com.google.android.apps.youtube.kids']],
  ['🌐', 'Chrome', ['com.android.chrome']], ['📷', 'Camera', ['com.google.android.GoogleCamera', 'com.sec.android.app.camera', 'com.android.camera', 'com.transsion.camera']],
  ['🖼', 'Gallery / Photos', ['com.google.android.apps.photos', 'com.sec.android.gallery3d', 'com.miui.gallery', 'com.android.gallery3d', 'com.transsion.gallery']],
  ['🎵', 'TikTok', ['com.zhiliaoapp.musically', 'com.ss.android.ugc.trill', 'com.zhiliaoapp.musically.go', 'com.ss.android.ugc.aweme']],
  ['📘', 'Facebook / Messenger', ['com.facebook.katana', 'com.facebook.lite', 'com.facebook.orca', 'com.facebook.mlite']],
  ['📸', 'Instagram / Threads', ['com.instagram.android', 'com.instagram.lite', 'com.instagram.barcelona']], ['👻', 'Snapchat', ['com.snapchat.android']],
  ['🐦', 'X (Twitter)', ['com.twitter.android']], ['🎬', 'Likee / Kwai / Snack', ['video.like', 'com.kwai.video', 'com.kwai.bulldog']],
  ['📺', 'Bigo Live', ['sg.bigo.live']], ['💭', 'imo / Telegram / Discord', ['com.imo.android.imoim', 'org.telegram.messenger', 'com.discord']],
  ['📌', 'Pinterest / Reddit', ['com.pinterest', 'com.reddit.frontpage']],
  ['🛍', 'Play Store / app stores', ['com.android.vending', 'com.sec.android.app.samsungapps', 'com.xiaomi.mipicks', 'com.heytap.market', 'com.bbk.appstore', 'com.huawei.appmarket']],
  ['⚙️', 'Settings', ['com.android.settings', 'com.miui.securitycenter']], ['🤖', 'MacroDroid', ['com.arlosoft.macrodroid']],
  ['🗑', 'Install / Uninstall', ['com.google.android.packageinstaller', 'com.android.packageinstaller', 'com.miui.packageinstaller', 'com.samsung.android.packageinstaller']],
  ['🎮', 'Free Fire', ['com.dts.freefireth', 'com.dts.freefiremax']], ['🔫', 'PUBG', ['com.tencent.ig', 'com.pubg.imobile']], ['🧱', 'Roblox', ['com.roblox.client']],
  ['⛏', 'Minecraft', ['com.mojang.minecraftpe']], ['🍬', 'Candy Crush', ['com.king.candycrushsaga']], ['🏃', 'Subway Surfers', ['com.kiloo.subwaysurf']],
];
const NAME = {}; for (const [i, n, ps] of KNOWN) for (const p of ps) NAME[p] = i + ' ' + n;
Object.assign(NAME, { 'com.android.systemui': '📱 Phone ki upar wali patti', 'com.google.android.permissioncontroller': '🔐 Ijazat ki khirki', 'com.android.permissioncontroller': '🔐 Ijazat ki khirki' });
export const appName = p => p === '@home' ? '🏠 Home screen' : NAME[p] || (() => { const s = String(p || '').split('.').filter(x => !/^(com|android|app|apps|google|org|net)$/.test(x)); const w = s[s.length - 1] || p; return '📦 ' + w.charAt(0).toUpperCase() + w.slice(1); })();

// ---------- ⏱ waqt (Pakistan) ----------
const PK = 5 * 3600e3;
export const pkDay = ms => new Date(ms + PK).toISOString().slice(0, 10);
export const endOfDay = ms => { const d = pkDay(ms); return Math.floor((new Date(d + 'T00:00:00Z').getTime() - PK + 864e5) / 1000) - 1; };   // aaj raat 11:59:59 (epoch s)
const hm = m => { m = Math.max(0, Math.round(Number(m) || 0)); return m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' ghanta' : m + ' min'; };
const ago = s => { if (!s) return 'kabhi nahi'; const m = Math.round((Date.now() / 1000 - s) / 60); if (m < 1) return 'abhi'; if (m < 60) return m + ' min pehle'; const h = Math.round(m / 60); return h < 24 ? h + ' ghante pehle' : Math.round(h / 24) + ' din pehle'; };
const clock = s => new Date(s * 1000 + PK).toISOString().slice(11, 16);

// ---------- 📥 phone ka data ----------
// p = "v1|t=<epoch>|u=<aaj gina>|c=<aaj ki hadd>|b=<battery>|<log>" (Ami: "v1|t=|tk=|fb=|yt=|tc=|fc=|yc=|b=|<log>" — aaj ke minute + hadd) · log: "hh:mm~pkg," (har minute screen on) · "!B~pkg~hh:mm," band app · "!S~~" Shorts ·
//   "!U~pkg~" uninstall · "!X~~" time khatam · "!D~~" naya din
// v2.469.0 (macro v10): '@pkg' = home screen (Usage access se pakka) · purane launcher naam bhi '@home' (card par '🏠 Home screen', ginti mein nahi) ·
//   h = 'a1w0u1' — a: MacroDroid accessibility 1 chal rahi / 2 'Not working' / 0 band · w: khud ON ki ijazat · u: Usage access
export const homeK = p => (p[0] === '@' || /launcher|(^|\.)home$/i.test(p)) ? '@home' : p;
export function parseDoc(p) {
  const s = String(p || ''); const o = { t: 0, u: 0, c: 0, b: '', mins: {}, ev: [] };
  const head = s.split('|'); let i = 0;
  for (; i < head.length; i++) { if (/^v\d*$/.test(head[i])) continue; const m = /^(t|u|c|b|mv|ug|s|a|h|tk|fb|yt|ig|iu|tc|fc|yc)=(.*)$/.exec(head[i]); if (!m) break; o[m[1]] = m[1] === 'b' || m[1] === 'ug' || m[1] === 'a' || m[1] === 'h' || m[1] === 'iu' ? m[2] : Number(m[2]) || 0; }
  if (o.a && o.a[0] === '@') o.a = o.a.slice(1);
  const log = head.slice(i).join('|');
  for (const e of log.split(',')) {
    if (!e) continue;
    if (e[0] === '!') { const [k, pk, tm] = e.slice(1).split('~'); o.ev.push({ k, pk: pk || '', tm: tm || '' }); continue; }
    const j = e.indexOf('~'); if (j < 0) continue; let pk = e.slice(j + 1).trim(); if (!pk) continue; pk = homeK(pk); o.mins[pk] = (o.mins[pk] || 0) + 1;
  }
  return o;
}
const AK = ['tk', 'fb', 'yt', 'ig'];
export function summarize(docs, now = Date.now()) {
  const today = pkDay(now), out = { last: 0, used: 0, cap: 0, bat: '', mins: {}, ev: [], days: {}, tk: 0, fb: 0, yt: 0, ig: 0, mv: 0, ug: '' };
  const L = (docs || []).map(d => ({ ...parseDoc(d.p), id: d.id })).filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  for (const x of L) {
    const day = pkDay(x.t * 1000);
    const D = out.days[day] || (out.days[day] = { used: 0, tk: 0, fb: 0, yt: 0, ig: 0, mins: {}, ev: [], ids: [] });
    D.used = Math.max(D.used, x.u); for (const k of AK) D[k] = Math.max(D[k], x[k] || 0); D.ids.push(x.id); D.ev.push(...x.ev);
    for (const [k, v] of Object.entries(x.mins)) D.mins[k] = (D.mins[k] || 0) + v;
    if (x.t >= out.last) { out.last = x.t; out.cap = x.c; out.bat = x.b; out.mv = x.mv || 0; out.ug = x.ug || ''; if (day === today) out.used = x.u; }
  }
  const T = out.days[today]; if (T) { out.mins = T.mins; out.ev = T.ev; out.used = Math.max(out.used, T.used); for (const k of AK) out[k] = T[k]; }
  return out;
}
const evName = { W: 'Waqt se bahar app kholi', B: 'Band app kholi', S: 'YouTube Shorts', U: 'Uninstall ki koshish', X: 'Time khatam', M: 'Settings mein MacroDroid', P: 'Ghalat PIN', K: '🔑 PIN se khola', F: '🚫 Rok fail (app band nahi hui)', E: '❓ Saamne ki app ka naam nahi mila', L: '🔒 Screen lock ki (Home ke baad bhi app band nahi hui)', A: '🛠 Accessibility khud ON ki', V: '📺 Chhoti khirki (YouTube minimise) band ki', Q: '📺 Har app ki chhoti khirki ki ijazat band ki (Shizuku)', Z: '🔒 Baar baar khola — phone 5 minute band kiya', T: 'Is app ka time poora', I: '💬 Instagram: chat ke ilawa khola (wapas chat)', J: '⚠️ Instagram ki chat nahi khuli (band kiya)' };
const AMI_NM = { tk: '🎵 TikTok', fb: '📘 Facebook', yt: '▶️ YouTube', ig: '📸 Instagram' };
const evApp = pk => AMI_NM[pk] || appName(pk);

// ---------- 🖼 khirki ----------
let LIVE = {}, liveStop = null, tick = null;
let A = null, P = null, U = {}, H = {}, err = '', mode = 'list', open = '', menu = false, newCode = '', draft = null, busy = '', edit = '', skind = 'kid';
export function kdOpen(ctx) {
  A = ctx; mode = 'list'; open = ''; menu = false;
  let d = $('kdDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'kdDlg';
    d.innerHTML = `<div class="kd-in"><header class="kd-h"><button type="button" class="kd-x" data-kd="back" aria-label="Wapas">‹</button><b id="kdT">👶 Bachon ke phone</b><button type="button" class="kd-x" data-kd="menu" aria-label="Aur">⋮</button></header><div class="kd-menu" id="kdMenu" hidden></div><div class="kd-b" id="kdB"></div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('cancel', e => { e.preventDefault(); back(); });
  }
  try { d.showModal(); } catch { d.setAttribute('open', ''); }
  window.ntKdClose = () => { back(); return true; };
  if (!liveStop && A.cloud.bachaLiveWatch) liveStop = A.cloud.bachaLiveWatch((L) => { if (!L) return; LIVE = {}; for (const x of L) LIVE[x.code] = parseDoc(x.p); if (mode === 'list' && !menu) paint(); });
  clearInterval(tick); tick = setInterval(() => { if (mode === 'list' && !menu && $('kdDlg')?.open) paint(); }, 60000);
  load(); paint();
}
function close() { const d = $('kdDlg'); try { d?.close(); } catch {} window.ntKdClose = null; try { liveStop?.(); } catch {} liveStop = null; clearInterval(tick); tick = null; }
function back() { if (menu) { menu = false; paint(); return; } if (mode !== 'list') { mode = 'list'; draft = null; edit = ''; paint(); return; } close(); }
async function load() {
  err = '';
  try {
    P = (await A.cloud.bachaList()).sort((a, b) => (a.at || 0) - (b.at || 0));
    paint(); latest().then(paint); migrate();
    await Promise.all(P.map(async ph => { try { const docs = await A.cloud.bachaUse(ph.code); U[ph.code] = summarize(docs); clean(ph.code, docs, U[ph.code]); } catch (e) { U[ph.code] = { err: String(e?.code || e?.message || e) }; } }));
    try { const days = await A.cloud.bachaDays(); H = {}; for (const x of days) (H[x.code] || (H[x.code] = {}))[x.day] = x; } catch {}
  } catch (e) { err = String(e?.code || e?.message || e); P = P || []; }
  paint();
}
// 3 din se purana kacha data = din ka khulasa (bachaDay) + mita do (reads / jagah kam)
async function clean(code, docs, S) {
  try {
    const cut = pkDay(Date.now() - 2 * 864e5);
    for (const [day, D] of Object.entries(S.days || {})) {
      if (day >= cut) continue;
      const top = Object.entries(D.mins).sort((a, b) => b[1] - a[1]).slice(0, 12);
      const ev = {}; for (const e of D.ev) if (evName[e.k]) ev[e.k] = (ev[e.k] || 0) + 1;
      await A.cloud.bachaDaySet(code + '_' + day, { code, day, used: D.used, tk: D.tk || 0, fb: D.fb || 0, yt: D.yt || 0, ig: D.ig || 0, top: JSON.stringify(top), ev: JSON.stringify(ev), at: Date.now() });
      await A.cloud.bachaUseDel(D.ids);
    }
  } catch (e) { console.warn('bacha clean', e); }
}
async function migrate() {   // v2.434.0: Papa mode khatam (jo laga ho band) + har phone par pinH ka khana (khali = PIN abhi nahi)
  const h = pinAll();
  for (const ph of P || []) {
    const patch = {};
    if (Number(ph.papa) > 0) patch.papa = '0';
    if (typeof ph.pinH !== 'string' || (h && ph.pinH !== h)) patch.pinH = h;
    if (!isAmi(ph) && (typeof ph.wf !== 'string' || typeof ph.wt !== 'string')) { patch.wf = String(Number(ph.wf) || 0); patch.wt = String(Number(ph.wt) || 0); }
    if (!isAmi(ph) && (ph.axv !== '1' || ph.ixv !== '1')) Object.assign(patch, ownPatch(ph, {}));   // v2.577.0 / v2.578.0: khali khane (0 = purana qaida)
    if (Object.keys(patch).length) { try { await A.cloud.bachaSet(ph.code, patch); Object.assign(ph, patch); } catch {} }
  }
}
const tmL = m => { m = ((Number(m) || 0) % 1440 + 1440) % 1440; const h = Math.floor(m / 60), mi = m % 60, h12 = h % 12 || 12; return h12 + (mi ? ':' + String(mi).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
const winOn = ph => (Number(ph?.wf) || 0) !== (Number(ph?.wt) || 0);
const winL = ph => tmL(ph.wf) + ' – ' + tmL(ph.wt);
function winOut(ph) {   // abhi waqt se bahar? (phone wala hi qaida)
  if (!winOn(ph)) return false;
  const d = new Date(), n = d.getHours() * 60 + d.getMinutes(), f = Number(ph.wf) || 0, t = Number(ph.wt) || 0;
  return t > f ? (n < f || n >= t) : (n < f && n >= t);
}
const toMin = v => { const m = /^\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s*$/i.exec(String(v || '')); if (!m) return -1; let h = Number(m[1]), mi = Number(m[2] || 0); const ap = (m[3] || '').toLowerCase();
  if (h > 23 || mi > 59) return -1; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h * 60 + mi; };
const WINS = [[0, 0, 'Poora din'], [960, 1260, '4 – 9 PM'], [900, 1200, '3 – 8 PM'], [840, 1260, '2 – 9 PM'], [600, 1260, '10 AM – 9 PM']];
const pinAll = () => (P || []).map(x => x.pinH).find(h => typeof h === 'string' && /^[0-9a-f]{64}$/.test(h)) || '';
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
async function setPin() {
  const L = P || []; if (!L.length) { A.notice('Pehle ⋮ → ➕ phone jorein'); return; }
  const a = (prompt('🔑 Naya PIN (4 se 8 hindse)\nBachon / Ami ke phone par MacroDroid' + ' aur Settings isi PIN se khulenge.') || '').trim(); if (!a) return;
  if (!/^\d{4,8}$/.test(a)) { A.notice('PIN sirf 4 se 8 hindse'); return; }
  const b = (prompt('Wahi PIN dobara likhein') || '').trim(); if (a !== b) { A.notice('❌ Dono PIN alag hain — dobara karein'); return; }
  const h = await sha('ntbk:' + a);
  busy = 'pin'; paint();
  try { await Promise.all(L.map(ph => A.cloud.bachaSet(ph.code, { pinH: h, at2: Date.now() }))); L.forEach(ph => ph.pinH = h); A.notice('🔑 PIN laga — ' + L.length + ' phones par 3 min mein (phir internet ke baghair bhi chalega)'); }
  catch (e) { A.notice('❌ PIN save nahi hua: ' + (e?.code || e?.message || e)); }
  busy = ''; paint();
}
// ---------- ⏱ v2.577.0: bache ke card par TikTok / Facebook / YouTube ka apna time + Shorts ----------
const OWN_V = 14, IG_V = 15, OWN_KUL = 999;   // macro v14 / Instagram v15 se chalta hai · 999 = apni hadd nahi, sirf kul time
let ownO = '';   // khuli list '<code>:<tk|fb|yt>'
const ownOn = (ph, k) => (k === 'ig' ? ph.ixv : ph.axv) === '1';   // yeh khane is phone ke doc mein likhe hain?
const igChat = ph => !(ph.ixv === '1' && ph.igC === '0');   // default ON
const ownX = (ph, k) => ownOn(ph, k) && Number(ph.xU) > now() ? Number(ph[k + 'X']) || 0 : 0;
const ownN = (ph, k) => ownOn(ph, k) ? Number(ph[k + 'L']) || 0 : 0;
export function ownSt(ph, k) {   // {m: 'b' band · 'l' apna time · 'k' kul time · 'a' hamesha, L}
  const L = ownN(ph, k), ps = OWN_APPS.find(a => a[0] === k)[3];
  if (L === 1) return { m: 'b', L }; if (L >= OWN_KUL) return { m: 'k', L }; if (L >= 5) return { m: 'l', L };
  const al = setOf(ph.allow || ',' + DEF_ALLOW.join(',') + ','), bl = setOf(ph.block || ',' + DEF_BLOCK.join(',') + ',');
  return { m: ps.some(p => bl.has(p)) ? 'b' : ps.every(p => al.has(p)) ? 'a' : 'k', L: 0 };
}
const ownUsed = (S, k) => Math.max(S?.[k] || 0, OWN_APPS.find(a => a[0] === k)[3].reduce((n, p) => n + (S?.mins?.[p] || 0), 0));
export function ownPatch(ph, o) {   // sab khane HAMESHA ek saath (macro inhein sirf axv / ixv '1' par parhta hai)
  const p = { axv: '1', ixv: '1', igC: igChat(ph) ? '1' : '0', shO: ph.axv === '1' && ph.shO === '1' ? '1' : '0', xU: Number(ph.xU) > now() ? String(ph.xU) : '0' };
  for (const [k] of OWN_APPS) { p[k + 'L'] = String(ownN(ph, k)); p[k + 'X'] = String(ownX(ph, k)); }
  return { ...p, ...o };
}
function ownHTML(ph, S) {
  const sh = ph.axv === '1' && ph.shO === '1', ch = igChat(ph);
  const shB = `<button type="button" class="kd-c kd-ow ${sh ? 'ol' : 'ob'}" data-kd-act="sh">🎬 Shorts <small>${sh ? '✅ ON' : '⛔ band'}</small></button>`;
  const chB = `<button type="button" class="kd-c kd-ow ${ch ? 'ol' : ''}" data-kd-act="ch">💬 Sirf chat <small>${ch ? '✅ ON' : 'band · poora khula'}</small></button>`;
  const chips = OWN_APPS.map(([k, i, n]) => {
    const st = ownSt(ph, k), u = ownUsed(S, k), cap = st.L + ownX(ph, k), is = ownO === ph.code + ':' + k;
    const t = st.m === 'b' ? '⛔ band' : st.m === 'l' ? `${u} / ${cap} min${u >= cap ? ' ⛔' : ''}` : st.m === 'a' ? '✅ hamesha' : u ? u + ' min · kul time' : 'kul time';
    return `<button type="button" class="kd-c kd-ow ${st.m === 'b' || (st.m === 'l' && u >= cap) ? 'ob' : st.m === 'l' ? 'ol' : ''}${is ? ' is-in' : ''}" data-kd-act="oo:${k}">${i} ${n} <small>${t}</small> ▾</button>` + (k === 'yt' ? shB : k === 'ig' ? chB : '');
  }).join('');
  let h = `<div class="kd-acts kd-owr">${chips}</div>`;
  const k = ownO.startsWith(ph.code + ':') ? ownO.slice(ph.code.length + 1) : '';
  if (k) {
    const st = ownSt(ph, k), b = (v, t, on) => `<button type="button" class="kd-c${on ? ' is-in' : ''}" data-kd-act="ow:${k}:${v}">${t}</button>`;
    const pre = [15, 30, 45, 60];
    h += `<div class="kd-owd"><small>${AMI_NM[k]} — ${esc(ph.nm)} ka roz ka time (kul ${hm(lim(ph))} ke andar)</small><div class="kd-row">
      ${b(1, '⛔ Band', st.m === 'b')}${pre.map(m => b(m, m === 60 ? '1 ghanta' : m + ' min', st.L === m)).join('')}${b('?', st.m === 'l' && !pre.includes(st.L) ? `✏️ ${st.L} min` : '✏️ Khud', st.m === 'l' && !pre.includes(st.L))}${b(OWN_KUL, '⏱ Kul time jitna', st.m === 'k')}
      ${st.m === 'l' ? `<button type="button" class="kd-c" data-kd-act="ox:${k}">➕ 15 min sirf aaj</button>` : ''}${ownX(ph, k) ? `<button type="button" class="kd-c" data-kd-act="oy:${k}">↺ Aaj ka +${ownX(ph, k)} hatao</button>` : ''}</div></div>`;
  }
  if (S?.last && !S.err && (S.mv || 0) < OWN_V) h += `<p class="kd-owv">⏳ Yeh chips phone par macro v${IG_V} ke baad chalenge${S.mv ? ' (abhi v' + S.mv + ')' : ''} — khud lagega, ya neeche 🔄 Abhi update.</p>`;
  else if (S?.last && !S.err && (S.mv || 0) < IG_V) h += `<p class="kd-owv">⏳ 📸 Instagram aur 💬 Sirf chat phone par macro v${IG_V} ke baad chalenge${S.mv ? ' (abhi v' + S.mv + ')' : ''} — khud lagega, ya neeche 🔄 Abhi update.</p>`;
  const iu = String(S?.live?.iu || '');
  if (ch && iu && (/^[qxe]:/.test(iu) || (S.ev || []).some(e => e.k === 'J'))) h += `<p class="kd-owv kd-iu">🩺 Instagram ki yeh screen phone theek se nahi pehchana — is card ki photo bhej dein:<br><small>${esc(iu.replace(/\./g, ' · '))}</small></p>`;
  return h;
}
function ownAct(ph, a) {
  const [w, k, v] = a.split(':'), code = ph.code;
  if (w === 'oo') { ownO = ownO === code + ':' + k ? '' : code + ':' + k; return paint(); }
  if (w === 'sh') { const on = !(ph.axv === '1' && ph.shO === '1'); return save(code, ownPatch(ph, { shO: on ? '1' : '0' }), on ? '🎬 Shorts ON (YouTube ke time mein ginenge)' : '🎬 Shorts band'); }
  if (w === 'ch') { const on = !igChat(ph); return save(code, ownPatch(ph, { igC: on ? '1' : '0' }), on ? '💬 Instagram: sirf chat' : '📸 Poora Instagram khula (time ki hadd wahi)'); }
  if (w === 'ow') {
    let m = Number(v);
    if (v === '?') { const x = prompt(AMI_NM[k] + ' — roz kitne minute? (5 se 600)', String(ownSt(ph, k).m === 'l' ? ownN(ph, k) : 30)); if (x === null) return; m = Math.round(Number(x)); if (!(m >= 5 && m <= 600)) { A.notice('5 se 600 minute likhein'); return; } }
    ownO = '';
    return save(code, ownPatch(ph, { [k + 'L']: String(m) }), m === 1 ? '⛔ ' + AMI_NM[k] + ' band' : m >= OWN_KUL ? '⏱ ' + AMI_NM[k] + ' — kul time jitna' : `⏱ ${AMI_NM[k]} roz ${hm(m)}${m > lim(ph) ? ' (kul time ' + hm(lim(ph)) + ' hi rahega)' : ''}`);
  }
  if (w === 'ox') {
    const n = ownX(ph, k) + 15, S = view(code), left = lim(ph) + addOn(ph) - (S?.used || 0);
    return save(code, ownPatch(ph, { [k + 'X']: String(n), xU: String(endOfDay(Date.now())) }), `➕ 15 min ${AMI_NM[k]} (aaj +${n})${left < 15 ? ' — kul time bhi kam hai, upar ➕ 15 min bhi dabayein' : ''}`);
  }
  if (w === 'oy') return save(code, ownPatch(ph, { [k + 'X']: '0' }), '↺ ' + AMI_NM[k] + ' ka aaj wala zyada hata');
}
async function save(code, patch, msg) {
  const ph = P.find(x => x.code === code); if (!ph) return;
  Object.assign(ph, patch); busy = code; paint();
  try { await A.cloud.bachaSet(code, { ...patch, at2: Date.now() }); A.notice((msg || '✅ Save') + ' — phone par 3 min mein'); }
  catch (e) { A.notice('❌ Save nahi hua: ' + (e?.code || e?.message || e)); load(); }
  busy = ''; paint();
}
const now = () => Math.floor(Date.now() / 1000);
const stopOn = ph => Number(ph.stop) > now();
const addOn = ph => Number(ph.addU) > now() ? Number(ph.add) || 0 : 0;
const lim = ph => Number(ph.lim) || DEF_LIM;
const isAmi = ph => ph?.kind === 'ami';
const kids = () => (P || []).filter(x => !isAmi(x));
const amiX = (ph, k) => Number(ph.xU) > now() ? Number(ph[k + 'X']) || 0 : 0;
const amiL = (ph, k) => Number(ph[k + 'L']) || AMI_LIM[k];
const amiBl = ph => setOf(ph.block || ',' + AMI_BLOCK.join(',') + ',');
const hs = m => { m = Math.max(0, Math.round(Number(m) || 0)); return m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' gh' : m + ' min'; };

// 📡 phone ka taza haal (bachaLive, har 3 min) + minute-war data (bachaUse) ek jagah
function view(code) {
  const S = U[code], L = LIVE[code];
  if (!L || !L.t || S?.err) return S;
  const o = { last: 0, used: 0, cap: 0, bat: '', mins: {}, ev: [], days: {}, tk: 0, fb: 0, yt: 0, ig: 0, mv: 0, ug: '', ...(S || {}) };
  o.mins = { ...o.mins }; o.ev = [...o.ev];
  if (L.t > (S?.last || 0)) { for (const [k, v] of Object.entries(L.mins)) o.mins[k] = (o.mins[k] || 0) + v; o.ev.push(...L.ev); }
  if (L.t >= (o.last || 0)) {
    o.last = L.t; if (L.b) o.bat = L.b; if (L.c) o.cap = L.c; if (L.mv) o.mv = L.mv; if (L.ug !== undefined) o.ug = L.ug;
    if (pkDay(L.t * 1000) === pkDay(Date.now())) { o.used = L.u || 0; for (const k of AK) o[k] = L[k] || 0; }
  }
  o.live = { t: L.t, s: L.s, a: L.a || '', h: L.h || '', iu: L.iu || '' };
  return o;
}
const dotOf = last => !last ? '⚪' : (now() - last) < 420 ? '🟢' : (now() - last) < 1800 ? '🟡' : '⚫';
const stOf = last => (now() - last) < 420 ? 'chalu · ' + ago(last) : (now() - last) < 1800 ? 'khabar ' + ago(last) : '📴 band / net nahi · ' + ago(last);
function nowHTML(S) {
  const L = S?.live; if (!L || now() - L.t > 600) return '';
  if (L.s === 0) return '<i class="kd-bd">📴 Screen band</i>';
  if (!L.a) return '';
  if (/launcher|\.home|systemui/i.test(L.a) || homeK(L.a) === '@home') return '<i class="kd-bd">🏠 Home screen</i>';
  return `<i class="kd-bd b">Abhi: ${esc(appName(L.a).replace(/^📦 /, ''))}</i>`;
}
// v2.450.0 (macro v9): rok fail = laal patti (aaj ki 'F' — jis app par Home nahi hua) · 'E' = macro ko saamne ki app ka naam nahi mila
function failHTML(S) {
  const ev = S?.ev || [], F = ev.filter(e => e.k === 'F'), E = ev.filter(e => e.k === 'E'), Lk = ev.filter(e => e.k === 'L');
  const Zk = ev.filter(e => e.k === 'Z');   // v13: band app 20 s mein 2 dafa = 5 minute lock
  if (Zk.length) return `<i class="kd-bd r">🔒 5 min lock ×${Zk.length} · ${esc(Zk[Zk.length - 1].tm || '')}</i>`;
  if (Lk.length) return `<i class="kd-bd r">🔒 Lock ki ×${Lk.length} · ${esc(Lk[Lk.length - 1].tm || '')}</i>`;   // v10: Home na chala to screen lock — rok hui
  if (F.length) { const ap = [...new Set(F.map(e => e.pk).filter(Boolean))].slice(0, 2).map(p => appName(p).replace(/^📦 /, '')); return `<i class="kd-bd r">⚠️ Rok fail${ap.length ? ': ' + esc(ap.join(', ')) : ''} · ${esc(F[F.length - 1].tm || '')}</i>`; }
  if (E.length) return `<i class="kd-bd r">❓ App ka naam nahi mila ×${E.length}</i>`;
  return '';
}
// v2.481.0 (macro v11): chhoti khirki (picture-in-picture) mein chalti video band ki = 'V'
function pipHTML(S) { const V = (S?.ev || []).filter(e => e.k === 'V'); return V.length ? `<i class="kd-bd b">📺 Chhoti khirki band ×${V.length} · ${esc(V[V.length - 1].tm || '')}</i>` : ''; }
// v2.469.0 (macro v10): phone ka haal — Usage access (asal app) + MacroDroid accessibility (Not working = 3 Dec wala masla). Sirf taza (10 min) data par.
function haalHTML(S) {
  const L = S?.live; if (!L || !L.h || now() - L.t > 600) return '';
  const m = /a(\d)w(\d)u(\d)(?:n(\d))?(?:p(\d))?/.exec(L.h); if (!m) return '';
  const out = [];
  if (m[3] === '0') out.push('⚠️ <b>Usage access nahi</b> — game pakarna kamzor. Bache ke phone par: Settings → Apps → Special app access → <b>Usage access → MacroDroid ON</b>.');
  if (m[1] !== '1') out.push(m[2] === '1' ? '🛠 MacroDroid accessibility band thi — phone <b>khud ON</b> kar raha hai.'
    : '⚠️ <b>MacroDroid accessibility ' + (m[1] === '2' ? '"Not working"' : 'band') + '</b> — phone par Settings → Accessibility → MacroDroid + MacroDroid UI Interaction <b>OFF → ON</b>.' + (m[3] === '1' ? ' (Rok phir bhi chalti hai — game par screen lock.)' : ''));
  if (m[4] === '0') out.push('🔔 <b>Notification access nahi</b> — chhoti khirki mein chalti video pakarna kamzor. Bache ke phone par: Settings → Apps → Special app access → <b>Notification access → MacroDroid ON</b>.');   // v2.481.0 macro v11
  if (m[5] === '1') out.push('📺 <b>YouTube ki chhoti khirki ki ijazat ON</b> — macro khud band kar deta hai; pakka: bache ke phone par Settings → Apps → Special app access → <b>Picture-in-picture → YouTube OFF</b>.');   // v2.482.0 macro v12
  return out.length ? `<div class="kd-ev">${out.join('<br>')}</div>` : '';
}
// 🔄 macro ka version / update ka haal (phone ke aakhri data se)
const UG = { e2: '⚠️ MacroDroid ko "All files access" do — warna khud update nahi', e4: '⚠️ Update nahi laga (macro list nahi mili)', e5: '⚠️ Update nahi laga (macro nahi mila)', e6: '⚠️ Update nahi laga (code nahi)', e9: '⚠️ Update mein ghalti — 🔄 dobara dabayein' };
function verHTML(ph) {
  const S = view(ph.code); if (!S?.last || S.err) return '';
  const L = LATEST[isAmi(ph) ? 'ami' : 'kid'] || 0, mv = S.mv || 0, sent = Number(ph.upf) > now() - 900 && Number(ph.upf) > S.last;
  if (!mv) return '<i class="kd-bd r">⚠️ Purana macro — 📲 naya link ek dafa lagayein</i>';
  const bad = UG[String(S.ug || '').slice(0, 2)];
  return (sent ? '<i class="kd-bd">⏳ update bheja — 3 min</i>' : '') + (L && mv < L ? `<i class="kd-bd b">⏳ v${mv} → v${L} aa raha</i>` : `<i class="kd-bd g">🔄 Macro v${mv} ✅</i>`) + (bad ? `<i class="kd-bd r">${esc(bad)}</i>` : '');
}
async function updAll() {
  const L = P || []; if (!L.length) return;
  busy = 'upd'; paint();
  try { const t = String(now()); await Promise.all(L.map(ph => A.cloud.bachaSet(ph.code, { upf: t }))); L.forEach(ph => ph.upf = t); A.notice('🔄 ' + L.length + ' phones ko update bheja — 3 min mein'); }
  catch (e) { A.notice('❌ ' + (e?.code || e?.message || e)); }
  busy = ''; paint();
}
function paint() {
  const b = $('kdB'), m = $('kdMenu'); if (!b) return;
  $('kdT').textContent = mode === 'rules' ? '⚙️ Qaide — sab bachon ke phone' : mode === 'setup' ? '📲 Naya phone jorna' : mode === 'alim' ? '⏱ Ami ka roz ka time' : '👶 Bachon ke phone';
  m.hidden = !menu; if (menu) m.innerHTML = `<div class="kd-row"><button type="button" class="kd-c pri" data-kd="add">➕ Bache ka phone</button><button type="button" class="kd-c pri" data-kd="addAmi">➕ 📱 Ami ka phone</button><button type="button" class="kd-c" data-kd="rules">⚙️ Bachon ke qaide (time · apps)</button><button type="button" class="kd-c" data-kd="setup">📲 Macro link / setup</button><button type="button" class="kd-c" data-kd="pin">🔑 MacroDroid PIN${pinAll() ? ' (badlo)' : ' lagao'}</button><button type="button" class="kd-c" data-kd="updAll">🔄 Sab phones par update</button><button type="button" class="kd-c" data-kd="reload">🔄 Taza karo</button></div>`;
  if (mode === 'rules') { b.innerHTML = rulesHTML(); return; }
  if (mode === 'setup') { b.innerHTML = setupHTML(); return; }
  if (mode === 'alim') { b.innerHTML = amiLimHTML(); return; }
  if (err) { b.innerHTML = `<div class="kd-empty"><b>⚠️ Data nahi aaya</b>${esc(err)}<br><small>Firestore rules (v2.96) PC par 5 min mein khud lagti hain — phir 🔄 Taza karo.</small></div>`; return; }
  if (!P) { b.innerHTML = '<div class="kd-empty">⏳ Load ho raha hai…</div>'; return; }
  if (!P.length) { b.innerHTML = `<div class="kd-empty"><b>Abhi koi phone nahi juda</b>⋮ se pehla phone jorein.<div class="kd-row c"><button type="button" class="kd-c pri" data-kd="add">➕ Bache ka phone</button><button type="button" class="kd-c pri" data-kd="addAmi">➕ 📱 Ami ka phone</button></div></div>`; return; }
  b.innerHTML = (pinAll() ? '' : `<button type="button" class="kd-c kd-pinw" data-kd="pin">⚠️ 🔑 MacroDroid PIN abhi nahi laga — dabayein (bina PIN MacroDroid kisi se nahi khulega)</button>`) + P.map(ph => isAmi(ph) ? amiCardHTML(ph) : cardHTML(ph)).join('');
}
function cardHTML(ph) {
  const S = view(ph.code), is = open === ph.code;
  const al = setOf(ph.allow || ',' + DEF_ALLOW.join(',') + ','), blk = setOf(ph.block || ',' + DEF_BLOCK.join(',') + ',');
  const cap = lim(ph) + addOn(ph), used = S?.used || 0, left = Math.max(0, cap - used), pct = cap ? Math.min(100, Math.round(used / cap * 100)) : 0;
  const bandOf = p => { const g = OWN_APPS.find(a => a[3].includes(p)); return g ? ownSt(ph, g[0]).m === 'b' : blk.has(p); };
  const last = S?.last || 0, dot = dotOf(last);
  const top = Object.entries(S?.mins || {}).sort((a, b) => b[1] - a[1]);
  const evc = {}; for (const e of S?.ev || []) if (evName[e.k]) evc[e.k] = (evc[e.k] || 0) + 1;
  const badges = [nowHTML(S), failHTML(S), pipHTML(S), winOn(ph) ? (winOut(ph) ? `<i class="kd-bd r">⏰ Waqt band · ${esc(winL(ph))}</i>` : `<i class="kd-bd">🕐 ${esc(winL(ph))}</i>`) : '', stopOn(ph) ? '<i class="kd-bd r">⏸ Aaj band</i>' : '', addOn(ph) ? `<i class="kd-bd b">➕ ${addOn(ph)} min aaj</i>` : '', busy === ph.code ? '<i class="kd-bd">⏳ save…</i>' : '', verHTML(ph)].join('');
  let h = `<div class="kd-card${is ? ' is-in' : ''}" data-kd-open="${esc(ph.code)}">
    <div class="kd-l1"><span>${dot} <b>${esc(ph.nm || 'Phone')}</b></span><small>${S?.err ? '⚠️ ' + esc(S.err) : last ? esc(stOf(last)) + (S.bat ? ' · 🔋' + esc(S.bat) + '%' : '') : '⏳ abhi khabar nahi aayi'}</small></div>
    <div class="kd-big"><span>⏱ <b>${hm(used)}</b> dekha</span><span class="${left ? '' : 'over'}">${left ? '⏳ <b>' + hm(left) + '</b> bacha' : '⛔ <b>Time khatam</b>'}</span></div>
    <div class="kd-bar"><i style="width:${pct}%" class="${pct >= 100 ? 'over' : pct >= 85 ? 'warn' : ''}"></i></div>
    ${badges ? `<div class="kd-bds">${badges}</div>` : ''}
    ${haalHTML(S)}
    ${top.length ? `<div class="kd-apps">${top.slice(0, is ? 30 : 3).map(([p, n]) => `<span${p[0] === '@' ? '' : ` data-kd-app="${esc(p)}"`}>${esc(appName(p))} <b>${hm(n)}</b>${al.has(p) ? ' ✅' : bandOf(p) ? ' ⛔' : ''}</span>`).join('')}</div>` : ''}
    ${Object.keys(evc).length ? `<div class="kd-ev">⚠️ ${Object.entries(evc).map(([k, n]) => esc(evName[k]) + ' ×' + n).join(' · ')}</div>` : ''}`;
  if (is) {
    const bl = (S?.ev || []).filter(e => 'BUPKWFELATIJ'.includes(e.k)).slice(-8).reverse();
    h += `<div class="kd-acts">
      <button type="button" class="kd-c" data-kd-act="add15">➕ 15 min</button><button type="button" class="kd-c" data-kd-act="add30">➕ 30 min</button>
      ${stopOn(ph) ? '<button type="button" class="kd-c pri" data-kd-act="unstop">▶ Phone kholo</button>' : '<button type="button" class="kd-c warn" data-kd-act="stop">⏸ Aaj band</button>'}
      ${addOn(ph) ? '<button type="button" class="kd-c" data-kd-act="unadd">↺ Zyada time hatao</button>' : ''}
    </div>
    ${ownHTML(ph, S)}
    ${bl.length ? `<div class="kd-sub"><small>Aaj ki koshishein</small>${bl.map(e => `<div>${esc(e.tm)} · ${esc(evName[e.k])}${e.pk ? ' — ' + esc(appName(e.pk)) : ''}</div>`).join('')}</div>` : ''}
    ${histHTML(ph)}
    <p class="kd-note">Roz ki hadd: <b>${hm(lim(ph))}</b> (⚙️ Qaide se) · ✅ = ginti mein nahi (hamesha) · ⛔ = band · App par tap = us ko ✅ hamesha / ⏱ time / ⛔ band. Tabdeeli phone par 3 min mein.</p>
    <div class="kd-acts"><button type="button" class="kd-c pri" data-kd-act="upd">🔄 Abhi update</button><button type="button" class="kd-c" data-kd-act="code">📲 Link + code</button><button type="button" class="kd-c" data-kd-act="name">✏️ Naam</button><button type="button" class="kd-c" data-kd-act="del">🗑 Phone hatao</button></div>`;
  }
  return h + '</div>';
}
function histHTML(ph) {
  const S = U[ph.code] || {}, M = { ...(H[ph.code] || {}) };
  for (const [d, D] of Object.entries(S.days || {})) M[d] = { day: d, used: D.used };
  const L = Object.values(M).sort((a, b) => b.day < a.day ? -1 : 1).slice(0, 7);
  if (L.length < 2) return '';
  const mx = Math.max(...L.map(x => x.used || 0), lim(ph));
  return `<div class="kd-sub"><small>📅 Pichhle din</small>${L.map(x => `<div class="kd-h7"><span>${x.day === pkDay(Date.now()) ? 'Aaj' : esc(x.day.slice(5))}</span><i><b style="width:${Math.round((x.used || 0) / mx * 100)}%"></b></i><em>${hm(x.used)}</em></div>`).join('')}</div>`;
}

// ---------- 📱 Ami ka phone (kind 'ami') — 3 apps ka apna time, baqi apps khuli ----------
const AMI_PRE = { tk: [60, 90, 120, 150, 180, 240], fb: [20, 30, 40, 60, 90], yt: [30, 45, 60, 90, 120] };
function amiCardHTML(ph) {
  const S = view(ph.code), is = open === ph.code, bl = amiBl(ph);
  const last = S?.last || 0, dot = dotOf(last);
  const top = Object.entries(S?.mins || {}).sort((a, b) => b[1] - a[1]);
  const evc = {}; for (const e of S?.ev || []) if (evName[e.k]) evc[e.k] = (evc[e.k] || 0) + 1;
  const xs = AMI_APPS.filter(([k]) => amiX(ph, k));
  const badges = [nowHTML(S), xs.length ? `<i class="kd-bd b">➕ aaj ${xs.map(([k, i]) => i + ' ' + amiX(ph, k)).join(' · ')} min</i>` : '', busy === ph.code ? '<i class="kd-bd">⏳ save…</i>' : '', verHTML(ph)].join('');
  const rows = AMI_APPS.map(([k, i, n, ps]) => {
    const band = ps.some(x => bl.has(x)), cap = amiL(ph, k) + amiX(ph, k), used = S?.[k] || 0, left = Math.max(0, cap - used), pct = cap ? Math.min(100, Math.round(used / cap * 100)) : 0;
    return `<div class="kd-ar"><span class="kd-an">${i} ${n}</span><span class="kd-av"><b>${hs(used)}</b> / ${hs(cap)}<em class="${band || !left ? 'over' : ''}">${band ? '⛔ poora band' : left ? hs(left) + ' bacha' : '⛔ khatam'}</em></span><div class="kd-bar"><i style="width:${band ? 100 : pct}%" class="${band || pct >= 100 ? 'over' : pct >= 85 ? 'warn' : ''}"></i></div></div>`;
  }).join('');
  let h = `<div class="kd-card ami${is ? ' is-in' : ''}" data-kd-open="${esc(ph.code)}">
    <div class="kd-l1"><span>${dot} <b>${esc(ph.nm || 'Ami ka phone')}</b><i class="kd-tag">📱 Ami</i></span><small>${S?.err ? '⚠️ ' + esc(S.err) : last ? esc(stOf(last)) + (S.bat ? ' · 🔋' + esc(S.bat) + '%' : '') : '⏳ abhi khabar nahi aayi'}</small></div>
    <div class="kd-ars">${rows}</div>
    ${badges ? `<div class="kd-bds">${badges}</div>` : ''}
    ${top.length ? `<div class="kd-apps">${top.slice(0, is ? 30 : 3).map(([p, n]) => `<span data-kd-app="${esc(p)}">${bl.has(p) ? '⛔ ' : ''}${esc(appName(p))} <b>${hm(n)}</b></span>`).join('')}</div>` : ''}
    ${Object.keys(evc).length ? `<div class="kd-ev">⚠️ ${Object.entries(evc).map(([k, n]) => esc(evName[k]) + ' ×' + n).join(' · ')}</div>` : ''}`;
  if (is) {
    const ev = (S?.ev || []).filter(e => 'BUSXM'.includes(e.k)).slice(-8).reverse();
    const extra = [...bl].filter(p => !AMI_BLOCK.includes(p) && !AMI_APPS.some(a => a[3].includes(p)));
    h += `<div class="kd-acts">
      <button type="button" class="kd-c" data-kd-act="ax:tk:30">➕ 30 min 🎵 TikTok</button><button type="button" class="kd-c" data-kd-act="ax:fb:15">➕ 15 min 📘 Facebook</button><button type="button" class="kd-c" data-kd-act="ax:yt:15">➕ 15 min ▶️ YouTube</button>
      ${xs.length ? '<button type="button" class="kd-c" data-kd-act="unx">↺ Zyada time hatao</button>' : ''}
    </div>
    ${ev.length ? `<div class="kd-sub"><small>Aaj ki koshishein</small>${ev.map(e => `<div>${esc(e.tm)} · ${esc(evName[e.k])}${e.pk ? ' — ' + esc(evApp(e.pk)) : ''}</div>`).join('')}</div>` : ''}
    ${extra.length ? `<div class="kd-sub"><small>⛔ Aap ki band ki hui apps (tap = kholo)</small><div class="kd-apps">${extra.map(p => `<span data-kd-app="${esc(p)}">⛔ ${esc(appName(p))}</span>`).join('')}</div></div>` : ''}
    ${amiHistHTML(ph)}
    <p class="kd-note">Roz: 🎵 <b>${hm(amiL(ph, 'tk'))}</b> · 📘 <b>${hm(amiL(ph, 'fb'))}</b> · ▶️ <b>${hm(amiL(ph, 'yt'))}</b>. Hamesha band: YouTube Shorts · sab games · Play Store · naya app / uninstall · MacroDroid. Settings khuli (sirf MacroDroid ka safha nahi). Baqi apps par time nahi. App par tap = ⛔ band / ✅ kholo. Tabdeeli phone par 3 min mein.</p>
    <div class="kd-acts"><button type="button" class="kd-c pri" data-kd-act="alim">⏱ Roz ka time badlo</button><button type="button" class="kd-c pri" data-kd-act="upd">🔄 Abhi update</button><button type="button" class="kd-c" data-kd-act="code">📲 Link + code</button><button type="button" class="kd-c" data-kd-act="name">✏️ Naam</button><button type="button" class="kd-c" data-kd-act="del">🗑 Phone hatao</button></div>`;
  }
  return h + '</div>';
}
function amiHistHTML(ph) {
  const S = U[ph.code] || {}, M = { ...(H[ph.code] || {}) };
  for (const [d, D] of Object.entries(S.days || {})) M[d] = { day: d, tk: D.tk, fb: D.fb, yt: D.yt };
  const L = Object.values(M).sort((a, b) => b.day < a.day ? -1 : 1).slice(0, 7);
  if (L.length < 2) return '';
  return `<div class="kd-sub"><small>📅 Pichhle din</small>${L.map(x => `<div class="kd-h7 a"><span>${x.day === pkDay(Date.now()) ? 'Aaj' : esc(x.day.slice(5))}</span><em>🎵 ${hs(x.tk)} · 📘 ${hs(x.fb)} · ▶️ ${hs(x.yt)}</em></div>`).join('')}</div>`;
}
function amiLimHTML() {
  const ph = P?.find(x => x.code === edit); if (!ph || !draft) return '<div class="kd-empty">Phone nahi mila</div>';
  return `<div class="kd-set"><p class="kd-note">📱 <b>${esc(ph.nm)}</b> — roz ka time (raat 12 baje naya din). Baqi apps par koi time nahi.</p>
    ${AMI_APPS.map(([k, i, n]) => `<h4>${i} ${n} — ${hm(draft[k])}</h4><div class="kd-row">${AMI_PRE[k].map(m => `<button type="button" class="kd-c${draft[k] === m ? ' is-in' : ''}" data-kd-al="${k}:${m}">${hm(m)}</button>`).join('')}<button type="button" class="kd-c" data-kd-al="${k}:?">✏️ Khud</button></div>`).join('')}
    <div class="kd-row c"><button type="button" class="kd-c pri big" data-kd="saveAlim">💾 Save — phone par 3 min mein</button></div></div>`;
}
function amiToggle(ph, p) {
  if (/game/i.test(p)) { A.notice('🎮 Game hamesha band hai'); return; }
  const grp = AMI_APPS.find(a => a[3].includes(p)), ps = grp ? grp[3] : [p], bl = amiBl(ph), on = ps.some(x => bl.has(x)), nm = grp ? grp[1] + ' ' + grp[2] : appName(p);
  const q = on ? `${nm} ko ✅ kholna hai?${AMI_BLOCK.includes(p) ? '\n(Is ke khulne se Ami ' + (p === 'com.arlosoft.macrodroid' ? 'macro band kar sakti hain' : 'nayi app / store khol sakti hain') + ')' : grp ? ' (phir roz ka time chalega)' : ''}` : `${nm} ko ⛔ ${grp ? 'POORA band (time ki jagah)' : 'band'} karna hai?`;
  if (!confirm(q)) return;
  for (const x of ps) on ? bl.delete(x) : bl.add(x);
  return save(ph.code, { block: ',' + [...bl].join(',') + ',' }, on ? '✅ ' + nm + ' khul gayi' : '⛔ ' + nm + ' band');
}
async function saveAlim() {
  const ph = P?.find(x => x.code === edit); if (!ph || !draft) return;
  await save(edit, { tkL: String(draft.tk), fbL: String(draft.fb), ytL: String(draft.yt) }, `⏱ Roz: TikTok ${hm(draft.tk)} · Facebook ${hm(draft.fb)} · YouTube ${hm(draft.yt)}`);
  mode = 'list'; draft = null; edit = ''; paint();
}

// ---------- ⚙️ qaide (sab BACHON ke phones par ek saath — Ami ka phone alag) ----------
const setOf = s => new Set(String(s || '').split(',').filter(Boolean));
// v2.436.0: Settings + MacroDroid HAMESHA 🔑 PIN se — chip tap se ✅ nahi hote (malik ne ghalti se dabaya to Settings bina PIN khulti thi)
const PINF = new Set(['com.android.settings', 'com.miui.securitycenter', 'com.arlosoft.macrodroid']);
const pinFix = d => { for (const p of PINF) { d.allow.delete(p); d.block.add(p); } return d; };
function rulesDraft() {
  const f = kids()[0] || {};
  return pinFix({ lim: Number(f.lim) || DEF_LIM, wf: Number(f.wf) || 0, wt: Number(f.wt) || 0, allow: setOf(f.allow || ',' + DEF_ALLOW.join(',') + ','), block: setOf(f.block || ',' + DEF_BLOCK.join(',') + ',') });
}
const stateOf = ps => ps.every(p => draft.allow.has(p)) ? 'a' : ps.some(p => draft.block.has(p)) ? 'b' : 't';
function rulesHTML() {
  if (!draft) draft = rulesDraft();
  const known = new Set(KNOWN.flatMap(k => k[2]));
  const extra = [...draft.allow, ...draft.block].filter(p => !known.has(p) && !NAME[p]);
  const seen = new Set(); for (const ph of kids()) for (const p of Object.keys(U[ph.code]?.mins || {})) if (!known.has(p) && !NAME[p]) seen.add(p);
  const chip = (lab, ps) => { if (ps.some(p => PINF.has(p))) return `<button type="button" class="kd-q b kd-pinf" disabled><b>🔑</b> ${esc(lab)} · PIN se</button>`; const s = stateOf(ps); return `<button type="button" class="kd-q ${s}" data-kd-q="${esc(ps.join(' '))}"><b>${s === 'a' ? '✅' : s === 'b' ? '⛔' : '⏱'}</b> ${esc(lab)}</button>`; };
  return `<div class="kd-set">
    <h4>⏱ Roz ka time (sirf ⏱ wali apps ginti mein)</h4>
    <div class="kd-row">${[30, 45, 60, 80, 90, 120, 150].map(m => `<button type="button" class="kd-c${draft.lim === m ? ' is-in' : ''}" data-kd-lim="${m}">${hm(m)}</button>`).join('')}<button type="button" class="kd-c" data-kd-lim="?">✏️ Khud</button></div>
    <h4>🕐 Phone kab chale — ${draft.wf === draft.wt ? 'poora din' : esc(tmL(draft.wf) + ' se ' + tmL(draft.wt) + ' tak')}</h4>
    <div class="kd-row">${WINS.map(([f, t, l]) => `<button type="button" class="kd-c${draft.wf === f && draft.wt === t ? ' is-in' : ''}" data-kd-win="${f}:${t}">${l}</button>`).join('')}<button type="button" class="kd-c${WINS.some(([f, t]) => draft.wf === f && draft.wt === t) ? '' : ' is-in'}" data-kd-win="?">✏️ Khud</button></div>
    <p class="kd-note">Is waqt ke bahar sirf ✅ hamesha wali apps (Phone, WhatsApp…) chalengi. Waqt khatam hone se 10 min pehle yaad. Phone apni ghari dekhta hai — internet nahi chahiye. Yeh kaam phone par ALAG droid '🕐 Bachon ka waqt' karta hai (khud lagta hai) — asal rok is se alag.</p>
    <h4>📱 Apps — tap = ✅ Hamesha chale · ⏱ Time mein · ⛔ Hamesha band</h4>
    <div class="kd-qs">${KNOWN.map(([i, n, ps]) => chip(i + ' ' + n, ps)).join('')}</div>
    ${[...new Set([...extra, ...seen])].length ? `<h4>📦 Doosri apps (bachon ke phone par dekhi gayin)</h4><div class="kd-qs">${[...new Set([...extra, ...seen])].map(p => chip(appName(p).replace(/^📦 /, '') + ' · ' + p, [p])).join('')}</div>` : ''}
    <div class="kd-row"><button type="button" class="kd-c" data-kd="pkg">➕ Package naam se app</button><button type="button" class="kd-c" data-kd="defs">↺ Shuru wale qaide</button></div>
    <p class="kd-note">🎵 TikTok · 📘 Facebook · ▶️ YouTube · 📸 Instagram ka apna time, 🎬 Shorts aur 💬 Sirf chat = <b>bache ke card par</b> (har bache ka alag). Wahan jo laga ho woh yahan ke chip se upar chalta hai. Uninstall / naya app = ⛔ Install / Uninstall. ⚙️ Settings / 🤖 MacroDroid hamesha 🔑 PIN se khulte hain — chip se nahi badalte (⋮ → 🔑 PIN).</p>
    <div class="kd-row c"><button type="button" class="kd-c pri big" data-kd="saveRules">💾 Sab phones par lagao</button></div>
  </div>`;
}
function cycle(ps) {
  if (ps.some(p => PINF.has(p))) return;
  const s = stateOf(ps), nx = s === 'a' ? 't' : s === 't' ? 'b' : 'a';
  for (const p of ps) { draft.allow.delete(p); draft.block.delete(p); if (nx === 'a') draft.allow.add(p); if (nx === 'b') draft.block.add(p); }
}
async function saveRules() {
  const K = kids(); if (!K.length) { A.notice('Pehle ⋮ → ➕ Bache ka phone jorein'); return; }
  if (KNOWN.find(k => k[1] === 'Phone / Contacts')[2].some(p => draft.block.has(p))) { if (!confirm('Phone (call) band karna hai? Emergency call bhi nahi hogi.')) return; }
  pinFix(draft);
  const patch = { lim: String(draft.lim), wf: String(draft.wf || 0), wt: String(draft.wt || 0), allow: ',' + [...draft.allow].join(',') + ',', block: ',' + [...draft.block].join(',') + ',' };
  busy = 'rules'; paint();
  try { await Promise.all(K.map(ph => A.cloud.bachaSet(ph.code, { ...patch, at2: Date.now() }))); K.forEach(ph => Object.assign(ph, patch)); A.notice('✅ Qaide ' + K.length + ' bachon ke phone par — 3 min mein lag jayenge'); mode = 'list'; draft = null; }
  catch (e) { A.notice('❌ Save nahi hua: ' + (e?.code || e?.message || e)); }
  busy = ''; paint();
}

// ---------- 📲 naya phone + setup ----------
function genCode() { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint32Array(10); crypto.getRandomValues(r); return [...r].map(x => a[x % a.length]).join(''); }
async function addPhone(kind) {
  const ami = kind === 'ami';
  const nm = (prompt(ami ? 'Phone ka naam' : 'Phone ka naam (jaise: Zara ka phone)', ami ? 'Ami ka phone' : '') || '').trim(); if (!nm) return;
  const f = kids()[0], code = genCode();
  const doc = ami
    ? { kind: 'ami', nm: nm.slice(0, 40), tkL: String(AMI_LIM.tk), fbL: String(AMI_LIM.fb), ytL: String(AMI_LIM.yt), tkX: '0', fbX: '0', ytX: '0', xU: '0',
        pinH: pinAll(), block: ',' + AMI_BLOCK.join(',') + ',', upf: '0', at: Date.now() }
    : { nm: nm.slice(0, 40), lim: String(f?.lim || DEF_LIM), add: '0', addU: '0', pinH: pinAll(), stop: '0', wf: f?.wf || '0', wt: f?.wt || '0',
        allow: f?.allow || ',' + DEF_ALLOW.join(',') + ',', block: f?.block || ',' + DEF_BLOCK.join(',') + ',', ...ownPatch({}, {}), upf: '0', at: Date.now() };   // v2.434.0: Papa mode nahi — ijazatein code se PEHLE, baad mein 🔑 PIN
  try { await A.cloud.bachaSet(code, doc, false); (P || (P = [])).push({ ...doc, code }); newCode = code; mode = 'setup'; menu = false; paint(); }
  catch (e) { A.notice('❌ Phone nahi bana: ' + (e?.code || e?.message || e)); }
}
function setupHTML() {
  const ph = P?.find(x => x.code === newCode), ami = ph ? isAmi(ph) : skind === 'ami', url = ami ? AMI_URL : MACRO_URL, who = ami ? 'Ami' : 'Bache';
  return `<div class="kd-set">
    ${ph ? '' : `<div class="kd-row c"><button type="button" class="kd-c${ami ? '' : ' is-in'}" data-kd="skKid">👶 Bachon ka macro</button><button type="button" class="kd-c${ami ? ' is-in' : ''}" data-kd="skAmi">📱 Ami ka macro</button></div>`}
    ${ph ? `<div class="kd-code"><small>${esc(ph.nm)} ka code</small><b>${esc(ph.code)}</b><button type="button" class="kd-c" data-kd="copy">📋 Copy</button></div>` : `<p class="kd-note">Har phone ka code: us phone ke card par tap → 📲 Link + code.</p>`}
    <p class="kd-note">🔑 <b>PIN:</b> ${pinAll() ? 'laga hua hai ✅' : '<b>abhi nahi laga</b>'} — MacroDroid${ami ? '' : ' aur Settings'} sirf isi PIN se khulte hain (10 min, phone lock = phir band). <button type="button" class="kd-c" data-kd="pin">🔑 PIN ${pinAll() ? 'badlo' : 'lagao'}</button></p>
    <p class="kd-note">🔄 Macro <b>khud update</b> hota hai (har 3 min jaanch) — aage kabhi link dobara nahi lagana.</p>
    <h4>${who} ke phone par (ek dafa, ~5 min) — <u>pehle ijazatein, code sab se aakhir mein</u></h4>
    <ol>
      <li>Play Store se <b>MacroDroid</b> install karein.</li>
      <li>Phone Settings → Apps → MacroDroid: <b>All files access</b> (khud update ke liye) · Display over other apps · Battery = <b>Unrestricted</b>.</li>
      <li>👁 <b>Usage access:</b> Settings → Apps → Special app access → <b>Usage access → MacroDroid ON</b> (game pakarna — accessibility toot bhi jaye to). Xiaomi / Tecno: MacroDroid ka <b>Autostart ON</b> + Recent mein 🔒 lock.</li>
      <li>🛡 <b>Uninstall ki pakki rok:</b> Settings → Security / Password &amp; security → (Other security settings) → <b>Device admin apps</b> → <b>MacroDroid ON</b>.</li>
      <li>Neeche wala <b>${ami ? '📱 Ami ka' : '👶 bachon ka'} macro link</b> kholein → MacroDroid mein <b>Import / Save</b> → jo ijazat maange <b>Allow</b> (Accessibility, Usage access).</li>
      <li><b>Notification chhupana:</b> MacroDroid ki notification ko lamba dabayein → band (macro phir bhi chalta rahega).</li>
      <li>Ab code poochhe to upar wala <b>code</b> likhein → "✅ Jur gaya". Is ke baad ${ami ? 'MacroDroid' : 'Settings / MacroDroid'} sirf 🔑 PIN se khulenge.</li>
      <li>Test: ${ami ? 'koi game / Play Store kholein → foran band' : 'TikTok kholein → foran band'}. 3 min mein card par 🟢 chalu + 🔄 Macro v… ✅.</li>
    </ol>
    <div class="kd-sub"><small>📌 Pehle se juda phone (purana macro, card par "⚠️ Purana macro")</small><div>1. MacroDroid kholein (🔑 PIN) → purana "${ami ? '📱 Ami' : '👶 Bachon'} ka phone" macro <b>delete</b> · 2. Neeche wala link kholein → Import · 3. Yahi code likhein. Bas — is ke baad sab khud.</div></div>
    <div class="kd-row c"><button type="button" class="kd-c pri" data-kd="wa">📲 Link WhatsApp par bhejo</button><button type="button" class="kd-c" data-kd="link">🔗 Link copy</button><a class="kd-c" href="${url}" download>📥 Macro file</a></div>
    ${ami ? `<p class="kd-note">📱 Ami ke phone par Settings khuli rahengi — sirf MacroDroid ka safha (Force stop / Uninstall / Accessibility) band. Factory reset koi app nahi rok sakti.</p>` : `<p class="kd-note">🛡 Sab se pakki rok: bache ke Gmail par Google <b>Family Link</b> (muft) — is ke saath bacha MacroDroid hata / phone reset nahi kar sakta.</p>`}
  </div>`;
}
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); A.notice(msg || '📋 Copy ho gaya'); } catch { prompt('Copy karein:', t); } }

async function onClick(e) {
  const t = e.target.closest('[data-kd],[data-kd-open],[data-kd-act],[data-kd-lim],[data-kd-win],[data-kd-al],[data-kd-q],[data-kd-app]'); if (!t) return;
  const d = t.dataset;
  if (d.kd) {
    const k = d.kd; if (k !== 'menu') menu = false;
    if (k === 'back') return back();
    if (k === 'menu') { menu = !menu; return paint(); }
    if (k === 'add') return addPhone('kid');
    if (k === 'addAmi') return addPhone('ami');
    if (k === 'skKid' || k === 'skAmi') { skind = k === 'skAmi' ? 'ami' : 'kid'; return paint(); }
    if (k === 'saveAlim') return saveAlim();
    if (k === 'rules') { mode = 'rules'; draft = null; return paint(); }
    if (k === 'setup') { mode = 'setup'; newCode = ''; return paint(); }
    if (k === 'reload') { P = null; U = {}; paint(); return load(); }
    if (k === 'updAll') return updAll();
    if (k === 'pin') return setPin();
    if (k === 'saveRules') return saveRules();
    if (k === 'defs') { draft = pinFix({ lim: DEF_LIM, wf: draft?.wf || 0, wt: draft?.wt || 0, allow: new Set(DEF_ALLOW), block: new Set(DEF_BLOCK) }); return paint(); }
    if (k === 'pkg') { const p = (prompt('App ka package naam (jaise com.example.game)') || '').trim().toLowerCase(); if (!/^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(p)) { if (p) A.notice('Package naam theek nahi'); return; } draft.block.add(p); return paint(); }
    if (k === 'copy') return copy(newCode, '📋 Code copy');
    const ph0 = P?.find(x => x.code === newCode), ami0 = ph0 ? isAmi(ph0) : skind === 'ami', url0 = ami0 ? AMI_URL : MACRO_URL;
    if (k === 'link') return copy(url0, '🔗 Link copy');
    if (k === 'wa') { window.open('https://wa.me/?text=' + encodeURIComponent((ami0 ? '📱 Ami ka phone' : '👶 Bachon ka phone') + ' — MacroDroid macro:\n' + url0), '_blank'); return; }
    return;
  }
  if (d.kdWin) {
    if (!draft) return;
    if (d.kdWin === '?') {
      const a = toMin(prompt('Phone kab se chale? (jaise 4 pm ya 16:00)', tmL(draft.wf || 960))); if (a < 0) { A.notice('Waqt samajh nahi aaya — jaise 4 pm'); return; }
      const b = toMin(prompt('Kab tak? (jaise 9 pm ya 21:00)', tmL(draft.wt || 1260))); if (b < 0) { A.notice('Waqt samajh nahi aaya — jaise 9 pm'); return; }
      if (a === b) { A.notice('Shuru aur khatam ek hi — poora din rakhna ho to "Poora din" dabayein'); return; }
      draft.wf = a; draft.wt = b; return paint();
    }
    const [f, w] = d.kdWin.split(':').map(Number); draft.wf = f; draft.wt = w; return paint();
  }
  if (d.kdLim) { let m = d.kdLim === '?' ? Number(prompt('Roz kitne minute? (jaise 80 = 1 ghanta 20 min)', String(draft.lim))) : Number(d.kdLim); if (!(m >= 5 && m <= 900)) return; draft.lim = Math.round(m); return paint(); }
  if (d.kdAl) { const [k, v] = d.kdAl.split(':'); const m = v === '?' ? Number(prompt(AMI_NM[k] + ' — roz kitne minute? (jaise 120 = 2 ghante)', String(draft?.[k] || ''))) : Number(v); if (!draft || !(m >= 5 && m <= 900)) return; draft[k] = Math.round(m); return paint(); }
  if (d.kdQ) { cycle(d.kdQ.split(' ')); return paint(); }
  if (d.kdApp && open !== t.closest('[data-kd-open]')?.dataset.kdOpen) { open = t.closest('[data-kd-open]')?.dataset.kdOpen || ''; return paint(); }
  if (d.kdApp) { e.stopPropagation(); const p = d.kdApp, ph1 = P.find(x => x.code === t.closest('[data-kd-open]')?.dataset.kdOpen); if (isAmi(ph1)) return amiToggle(ph1, p); mode = 'rules'; draft = null; paint(); setTimeout(() => $('kdB')?.querySelector(`[data-kd-q~="${CSS.escape(p)}"]`)?.scrollIntoView({ block: 'center' }), 50); return; }
  const card = t.closest('[data-kd-open]'), code = card?.dataset.kdOpen;
  if (d.kdAct && code) {
    e.stopPropagation(); const ph = P.find(x => x.code === code); if (!ph) return; const a = d.kdAct;
    if (a === 'sh' || a === 'ch' || /^o[owxy]:/.test(a)) return ownAct(ph, a);   // v2.577.0 · 'ch' v2.578.0
    if (a.startsWith('ax:')) {
      const [, k, n] = a.split(':'), live = Number(ph.xU) > now(), patch = { xU: String(endOfDay(Date.now())) };
      for (const [kk] of AMI_APPS) patch[kk + 'X'] = String((live ? Number(ph[kk + 'X']) || 0 : 0) + (kk === k ? Number(n) : 0));
      return save(code, patch, `➕ ${n} min ${AMI_NM[k]} (aaj kul +${patch[k + 'X']})`);
    }
    if (a === 'unx') return save(code, { tkX: '0', fbX: '0', ytX: '0', xU: '0' }, '↺ Zyada time hata');
    if (a === 'upd') return save(code, { upf: String(now()) }, '🔄 Update bheja');
    if (a === 'alim') { edit = code; draft = { tk: amiL(ph, 'tk'), fb: amiL(ph, 'fb'), yt: amiL(ph, 'yt') }; mode = 'alim'; return paint(); }
    if (a === 'add15' || a === 'add30') { const n = a === 'add15' ? 15 : 30; return save(code, { add: String(addOn(ph) + n), addU: String(endOfDay(Date.now())) }, `➕ ${n} min (aaj kul +${addOn(ph) + n})`); }
    if (a === 'unadd') return save(code, { add: '0', addU: '0' }, '↺ Zyada time hata');
    if (a === 'stop') return save(code, { stop: String(endOfDay(Date.now())) }, '⏸ Aaj phone band');
    if (a === 'unstop') return save(code, { stop: '0' }, '▶ Phone khul gaya');
    if (a === 'name') { const nm = (prompt('Naya naam', ph.nm || '') || '').trim(); if (nm) return save(code, { nm: nm.slice(0, 40) }, '✏️ Naam'); return; }
    if (a === 'code') { newCode = code; mode = 'setup'; return paint(); }
    if (a === 'del') {
      if (!confirm(`"${ph.nm}" hatana hai? Phone par macro aakhri qaide par chalta rahega magar data aana band — phone se macro bhi hatayein (🔑 PIN se MacroDroid khol kar).`)) return;
      try { await A.cloud.bachaDel(code); P = P.filter(x => x.code !== code); A.notice('🗑 Hata diya'); } catch (er) { A.notice('❌ ' + (er?.code || er?.message || er)); }
      return paint();
    }
    return;
  }
  if (d.kdOpen) { open = open === d.kdOpen ? '' : d.kdOpen; paint(); }
}
