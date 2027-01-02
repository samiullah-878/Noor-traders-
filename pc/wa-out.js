// 2 Jan 2027 (v1.81): 🧾 '+p' = WhatsApp ki sab transfer notes ki ek parchi (ek-parchi.js: larke ki chat, group mein note ki tasveer par reply, Business phone se khud) · '20 tt' = sirf note, label nahi (label-wa v1.7)
// 30 Dec 2026 (v1.80): ⚡ label-wa v1.6 (sawal aur label tez) · rabta toot kar jure to beech ki barcode tasveerein / number bhi (10 min tak) · dobara jurne ka intezar 30 s se zyada nahi (pehle 5 min tak) · ruke paigham dobara maango (wa-parchi v2.74 wala ilaaj yahan bhi).
// 24 Dec 2026 (v1.70): hz-card v1.15 (📅 calendar se hazri bharose wala mulazim bhi) — yeh file sirf dobara shuru ke liye chhui.
// 22 Dec 2026 (v1.68, malik: 'Ye bi picture hi jaiya · Or Urdu ma ho'): 🚪🖼 gate pass = URDU TASVEER (gate-pic.js -> wa-a4 -Mode gate), bina likhai; na bane = purani likhai. Jawab / cancel Urdu mein · Urdu hindse ۱ / ۲ bhi · group ka gate pass ab tez line mein (videos ke peeche nahi).
// 22 Dec 2026 (v1.66): 🖼 tasveer bina likhai (txt khali) bhi jati hai + tl 1 = tez line — ws-wa v1.1 (wholesale bill sirf tasveer).
// 14 Dec 2026: hz-wa v1.13 + hz-card v1.9 + hz-bahar v1.0 (🖥 bahar jane ki screen · 'nahi' ke baad dobara = nayi request) — yeh file sirf dobara shuru ke liye chhui.
// 12 Dec 2026 (v1.56): 📄 PDF + 'Print' (caption / PDF par reply) -> waIn (mt application/pdf) -> wa-parchi pdfDo -> A4.
// =========================================================
// 12 Dec 2026: hz-wa v1.12 (ijazat nama ka thermal print) — yeh file sirf dobara shuru ke liye chhui.
// v1.53 (9 Dec): hz-card v1.7 (kiosk ✅ Hazri / 🏠 Checkout chips) — yeh file sirf dobara shuru ke liye chhui.
// v1.52 (9 Dec, malik: 'pdf ma bills ki tasveerin or saman ki tasveerian bi'): waOut `pf` = wa-media\bp-<id>.pdf (sirf yehi naam + yehi folder, vf jaisi pabandi) —
//   raat-report ki har ghante wali Daily Sale PDF jab us mein bill / samaan ki tasveerein hon (Firestore doc 1 MB se bari ho sakti hai). Bara PDF = lamba waqt (MB ke hisaab se).
// v1.51 (9 Dec): hz-wa v1.8 (🪪 Cards se har larke ko us ke card ki tasveer) — yeh file sirf dobara shuru ke liye chhui.
// v1.47 (2 Dec, malik: 'gate pass par transfer note ke liye group chunne ka option — group chunein, us mein jaye'): 👥 GROUP — blueAccess/gpWa.g / tnWa.g (app ki setting
//   mein '👥 Group chuno') ho to gate pass / transfer note ka paigham SIRF us group mein (numbers par nahi). Group mein usi paigham par reply 1 / 2 = group ka KOI BHI member
//   (naam pushName se) — sirf jab quoted paigham wahi gate / TN paigham ho aur isi group mein gaya ho. Group ki baqi baat-cheet: KUCH NAHI (na parhna, na log, location bhi nahi).
//   🛒 kind 'pur' (transfer-sync -> pur-wa.js) purchase bill ki PDF group mein — wahi group raasta.
// v1.46 (2 Dec, malik: 'transfer note godam ki setting ke number par · reply 1 = dukan ke larke ko · wo 1 = Aane wala maal se hat jaye'): kind 'tn' (transfer-sync -> tn-wa.js) =
//   tez line (apna mulazim) + gahak ki din ki hadd mein nahi; jawab TNW.reply — SIRF usi paigham par reply 1 / 2, SIRF jis number ko woh paigham gaya tha.
// v1.44 (1 Dec raat, malik: 'ginti ki report WhatsApp par + shaam PDF'): repPrint ab job.pt (thermal ki poori likhai) pehle leta hai — ginti-wa.js ki PDF ka caption chhota, list pt mein.
// v1.43 (1 Dec raat): hz-card v1.3 (kaam ki 5 tak tasveerein + larkon ki tasveer hzPic) — yeh file sirf dobara shuru ke liye chhui.
// v1.42 (1 Dec raat, malik: 'camera sirf WiFi par · dukan ka hotspot par nahi' + 'net badalne par cheezein rukti hain'): 📶 PC hotspot par ho (net-mode.js, doctor
//   pehchanta) = VIDEO wale paigham (vf: bill / group / 📼 / gate pass / maangi hui video) ruke rehte hain, WiFi aate hi khud (ruki video 48 ghante tak purani nahi
//   maani jati) · likhai / tasveer pehle jaisi · zinda v1.2: toota sunne wala hissa / atka rabta = khud dobara (chalta paigham poora kar ke). AI nahi.
// v1.41 (1 Dec): hz-wa v1.4 + hz-card v1.2 (Cards se larke ka ✏️ / 🗑) — yeh file sirf dobara shuru ke liye chhui.
// v1.40 (1 Dec, malik: 'Pc code nahi bhej raha'): WhatsApp ne 5:19 se purana version 405 se rok diya (sab Baileys duniya mein) — version ab WhatsApp Web se seedha + 405 par dobara + saaf paigham.
// v1.39 (1 Dec, malik: 'WhatsApp par roti likhein to roti ka waqt shuru'): 'roti 30' / 'roti band' (malik / Mubeen) + roti ki list par reply mein codes (3 7 · 0) hz-wa tak.
// v1.38 (30 Nov, malik: 'larkon ka card — PC par scan = hazri · selfie link · warning · kaam ka reminder'): kind 'hz' (hz-card.js) = larke ko hazri / kaam ka paigham —
//        SIRF jab number hazri ke larkon (blueAccess/hzCodes) mein ho = tez line + gahak ki din ki hadd mein nahi; 'bataya 3 7' (malik / Mubeen) hz-wa tak.
// v1.37 (29 Nov, malik: 'larkon ka number lagayein — har bill ka number + raqam + total un ko'): kind 'sm' (sm-wa.js) = larke ka apna bill — SIRF malik ke lagaye number
//        (blueAccess/larkaWa.m) par tez line (apna mulazim, gahak nahi) aur gahak ki din ki hadd mein nahi ginta. Kisi aur number par kind 'sm' = aam gahak wali line.
// v1.36 (24 Nov): 📊 aaj ki WhatsApp videos ki ginti + KB waLinkOut {vday, vn, vk} — app ke '🔥 PC ka bojh' mein (internet ka sab se bara hissa). Baqi wahi.
// v1.35 (24 Nov, malik: gate pass ka jawab 12:19 → paigham 12:22 — 'kuch seconds mein la aao' · 'cameras ki videos nahi aa rahi'): DO LINES — 't' tez line SIRF
//        likhai (gate pass + us ka jawab, malik / Mubeen / jure number ka text) aur 'm' line (video / tasveer / group / gahak) SAATH saath chalti hain; pehle EK line thi
//        aur 14 MB ki video (sab cameras / bill) ki upload 3 min tak sab ko rok deti thi. Video ka waqt us ke naap se (90 s + 30 s fi MB, 15 min tak); waqt khatam = DOBARA
//        NAHI (upload peeche chal rahi ho to dohri video), der se pohanche to 'sent', aur tab tak agli video nahi (internet do mein na bate). 📼 sab cameras (kind bvs)
//        line mein sab se peeche (bill video / gahak pehle). Gate jawab ka paigham yaad se (gpWid) + bante hi seedha line mein (gpPut). Ghalti par dobara koshish 20 s
//        baad bina line roke (nxAt). Groups ki list har 15 min khud + waOutGroups.me (Business number). waLinkOut vq (line mein video) + vl (aakhri video: KB, s, ✓ / ✕).
// v1.34 (23 Nov): sirf kh-wa v1.16 (recording ke GHANTE: billClip.rkd 0.125 = 3 ghante) ke liye dobara shuru — is file ka kaam wahi. Sab cameras ki recording (live-cam v2.3) ke waOut {grp, vf bv-sab-*.mp4} purane group raaste se hi jate hain.
// v1.33 (20 Nov): sirf kh-wa v1.15 (recording ke din billClip.rkd) ke liye dobara shuru — is file ka kaam wahi.
// v1.32 (20 Nov): sirf kh-wa v1.14 (waqt '11:06 se 7 minute' · 'kal 3:45' · 'subah / shaam') ke liye dobara shuru — is file ka kaam wahi.
// v1.31 (20 Nov, malik: 'WhatsApp par time ka clip'): kh-wa v1.13 — live mein camera chunne ke baad likha WAQT (3:45 · 3:45 5 · 3:40-3:50) bhi kh-wa ko (KHW.waits(number, likhai)); baqi pehle jaisa.
// v1.30 (20 Nov, malik: 'clips bhejein, reply mein naam likh dein to seekh jaye'): 📦 Loading ginti (ginti-cam.js) ke 🚨 bina note alarm (waOut 'gi-…', field ev) par
//        SIRF malik ka REPLY (1 / 2 / 3 / item ka naam / 0) → gintiEv/<ev>.rep {tx, at, by} — item dhoondna / yaad karna / jawab ginti-cam karta hai. Business phone se reply bhi (giOwn).
// v1.29 (19 Nov): kh-wa v1.12 (📹 'live' -> camera list -> 📸 / pichhle 30 sec … 30 min ki video) — is file mein sirf version (doctor dobara chalaye).
// v1.28 (19 Nov, malik: 'din mein jitni videos banein SAB WhatsApp group mein · counter-wise'): 👥 waOut `grp` = group ka jid (bill-clip v2.9 bhejta hai,
//        sirf malik ke chune group — blueAccess/billWaGroup). Group = apni line: gahak ka faasla / din ki hadd (cfg.gap / cfg.lim) na khaye na ruke —
//        gahak ka faasla chal raha ho to beech mein group ki video; gahak ki hadd poori ho tab bhi group chalta. Groups ki list blueAccess/waOutGroups
//        {j: JSON [[jid, naam, log, announce]]} — jurte hi + app ka 🔄 (waOutGroupsReq). Group ka koi paigham PARHA nahi jata (pehle jaisa).
// v1.27 (18 Nov, malik: 'bill number likhein to us ki video hamare aur Mubeen ke WhatsApp par full speed se'): 🎥 waOut `vf` = isi PC ki file wa-media\bv-<id>.mp4
//        (bill-clip v2.8 banata hai) → WhatsApp VIDEO (caption = txt). Sirf `bv-…mp4` naam, sirf wa-media folder (koi aur file kabhi nahi). Bhej kar `rid` wale
//        billClipWa/<rid>.s.<naam> = ok / ✕ wajah (app chip). Malik / Mubeen = tez line (isFast) — gahak ki line / faasla nahi badla.
// v1.24 (14 Nov, malik: 'koi bhi report mujhe aaye, us ke reply mein print likhoon to print aa jaye — thermal par'): 🖨 `repPrint` — malik (apne phone ya Business phone se) kisi REPORT paigham (waOut id 'rp-…') par reply `print`
//        -> khataPrints/wr-<id> {j: {k:'txt'}} -> pos-khata-sync (v) thermal par chhapta hai aur nateeja malik ko. Sirf malik, sirf report wale paigham; baqi 'print' pehle jaisa (wa-parchi).
// v1.23 (14 Nov): kh-wa v1.8 — 📝 tafseel lazmi: tafseel ka jawab (aam likhai) kh-wa tak pohanchane ka darwaza (KHW.waits).
// v1.22 (14 Nov, malik: 'larka Business number par apna code likhe -> wajah -> roz ki pehli 2 khud manzoor, baqi hum WhatsApp par OK karein · kisi bhi phone se'):
//        hz-wa.js (🚶 bahar jane ki request) — yahan sirf bulana: hzIn (aane wala chhota number / request par reply 1-2) · hzOwn (Business phone se malik ka reply) · HZ.tick (30 s).
//        Aane wale paigham mein ab chauthi cheez: SIRF 1-3 hindse ka code (jo kisi larke ka ho) ya hamare request-paigham par reply 1 / 2 — baqi kuch nahi parha jata.
// v1.21 (14 Nov): kh-wa v1.7 (👥 'hazri' likhne par hazri ki report + reports menu mein 5) — is file mein sirf version (doctor dobara chalaye).
//  wa-out.js  v1.0 (2026-11-07) — 📲 GAHAK KO WHATSAPP PARCHI (naya number, background se)
//  Malik (7 Nov 2026): "WhatsApp wala karna hai — wo ek NAYA number hai, Noor Traders ka business account; itne zyada client bhi nahi aate".
//
//  Dukan ka ALAG WhatsApp Business number (0329-… · malik ne chuna) PC par linked device (Baileys — wahi package wa-mods\ se jo
//  wa-parchi.js lagati hai; yeh script khud install NAHI karti). Asal dukan number (parchi parhne wala) is se alag rehta hai — ban ka
//  khatra asal number par nahi.
//  v1.20 (14 Nov, malik ki screenshot: Business phone se hi "✕ gahak ka number nahi mila" par reply mein number likha — kuch nahi hua): 👤 `ownNum` — is number se KHUD likha (fromMe)
//        chhota REPLY jis mein mobile number ho = malik ka paigham (waIn, from = malik) -> wa-parchi gahakSet. Bot ke apne bheje paigham (3EB0… id / ownSent) KABHI nahi; number na ho = chhua bhi nahi.
//  v1.19 (13 Nov, malik: "website ka order WhatsApp par aaye with item code — hum reply mein bill likhein to bill ban jaye"): 🧾 ONLINE ORDER -> POS BILL (billTry).
//        Is number se (fromMe) kisi order par REPLY "bill" + us order mein "#NT <item>x<tadad> … =<kul>" -> appSales/wb<order id> {status new, role staff}
//        -> sale-post ka WAHI raasta: UN-POSTED counter bill, POS ke rate, thermal print. Gahak ka paigham khud KABHI nahi parha jata (sirf apne reply ke andar quoted order).
//  v1.1 (8 Nov): heartbeat juda na ho tab bhi (app ko zinda / band ka pata), hukum ka log.
//  v1.4 (9 Nov): job mein `rq` = pehle bheje job ka id → yeh paigham USI ke REPLY (quote) mein (malik: "poori list Mubeen ki photo ke reply mein").
//        Bheja hua paigham yaad (sentM, 200) — restart ke baad asal doc ka `wid` se quote; asal bheja hi na gaya = bina quote.
//  v1.5 (9 Nov): 🚚 DELIVERY (malik: "location bhejein to faasla naapo, aana-jana km · 30 km = 1 litre = Rs 400 → Rs 700 · pehle hum OK karenge · phir location
//        delivery boy ko"). Aane wale paigham mein SIRF location (locationMessage / liveLocationMessage) — aur sirf us gahak ki jise 24 ghante mein bill
//        gaya (wa-out-cust.json); baqi har paigham chhor (na parhna, na save). Dukan → gahak sarak ka faasla (OSRM muft, na mile = seedhi lakeer × 1.3 andaza),
//        aana-jana × petrol ÷ km fi litre × (1 + nafa%) → 50 ke qareeb (blueAccess/deliveryCfg) → deliveryReq/<id> + malik ko WhatsApp. Malik app mein ✅ OK
//        {st ok, fin} → gahak ko charges + delivery boy ko location (waOut `loc`) + Mubeen ko khabar. AI NAHI.
//  Kaam: pos-khata-sync.js har NAYI khata entry (jis gahak ke khate par 📲 tick + mobile) par waOut/<entryId> {st:'new'} likhti hai →
//  yeh script text paigham bhejti hai (har paigham ke beech GAP sec, din mein LIM se zyada nahi), st 'sent' / 'err' / 'skip' + wajah.
//  Aane wale paigham KABHI nahi parhti (sirf bhejna). Group / broadcast kabhi nahi. Number WhatsApp par na ho = skip (koshish nahi).
//  App: blueAccess/waLinkOut (haalat, QR / code, aaj ki ginti) · waCmdOut (hukum: code / link / relink / logout) · waOutCfg {on, lim, gap}
//       · waOutLog {L:[aakhri 60]} — sab yeh script likhti hai (waOutCfg malik). Lock 47842. Log: wa-out-log.txt
// =========================================================
try { require('./sig-quiet.js'); } catch {}   // v1.55: 🔒 WhatsApp (libsignal) ki khufia chabiyan log mein nahi
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');
// v1.2 (8 Nov): .alive heartbeat (zinda.js) — doctor latki hui wa-out ko dobara chalaye (pehle .alive nahi tha: atka node 'zinda' dikhta, naya bat lock (3) par band, app mein 'PC chup')
const ZINDA = (() => { try { return require('./zinda.js')(__filename, { fsExit: true, snapExit: true }); } catch (e) { const f = path.join(__dirname, path.basename(__filename, '.js') + '.alive'); setInterval(() => { try { fs.writeFileSync(f, String(Date.now())); } catch {} }, 30000); return { guard: fn => fn }; } })();
const { pathToFileURL } = require('url');
const DIR = __dirname, BUSINESS_ID = 'noor-traders', LOCK_PORT = 47842, VER = '1.81';   // v1.79 (29 Dec): 🏷 label: usi paigham par reply se ginti theek / ruk jao / dobara, note 20 s baad, kai tasveeron ka ek note, ghalat note par malik / Mubeen ka 1 (label-wa v1.5, gate-pic v1.2) · v1.78 (28 Dec): 🔢 label: chhote code (49), tareekh code nahi, 'saaf nahi' par code likhna (label-wa v1.4, bc-read v1.1) · v1.77 (27 Dec): ↻ ruka hua transfer note dobara (label-wa v1.3) · v1.76 (27 Dec): 🏬 label ka transfer note default Godam 2 se, sawal nahi (label-wa v1.2) · v1.75 (27 Dec): 🧾 label ke saath transfer note — '12 t' / '12 t2' (label-wa v1.1) · v1.74 (27 Dec): 🚪 gate pass / TN rabta tootne par khud dobara (3 dafa) + nakaam = malik ko khabar ·   // v1.73 (26 Dec): 🧮 'rate' mein ghee / tel aage ka tajziya (oil-rate v1.1 + tel-tajziya) · v1.72 (26 Dec): 🏷 barcode ki tasveer -> Urdu mein 'kitne label?' -> label print (label-wa.js + bc-read.js)   // v1.71 (25 Dec): 💵 cash purchase 25 Dec se khate mein foran payment (kh-wa v1.25 + hz-card v1.16 ka baqaya app jaisa)   // v1.69 (22 Dec): 📦🖼 transfer note Urdu tasveer (tn-wa v1.2 — tick / reply khatam) + 🔁 gate pass dobara post = naya gate pass   // v1.68 (22 Dec): 🚪🖼 gate pass Urdu tasveer (gate-pic v1.0)   // v1.67 (22 Dec, malik: 'tum is hisaab se rate bana lo'): 🛢 Business number par malik ka 'rate' = tel ka andaza / list (oil-rate.js)   // v1.66 (22 Dec): tasveer bina likhai (ws-wa v1.1)   // v1.65 (22 Dec): kh-wa v1.21 — 'reports' 10 = 📈 Mandi ki khabar (sirf malik)   // v1.64 (22 Dec): hz-wa v1.18 + hz-card v1.14 — roz ke hazri paigham malik ko BAND   // v1.63 (19 Dec): hz-card v1.13 — ☑ Hazri list ke check box se haath ki hazri (hzCmd 'hin')   // v1.62 (17 Dec): hz-card v1.12 — ➕ khate wale ko hi mulazim banao (hzCmd staff op 'add')   // v1.61 (16 Dec): 🔔 Yaad — app blueAccess/yaadSend -> waOut yd-* (party + malik), haal yaadSent   // v1.60 (14 Dec): hz-card v1.11 + hz-wa v1.16 + hz-bahar v1.3 — 🖥 bahar screen par bahar walon ka stop watch   // v1.59 (14 Dec): hz-wa v1.15 — 🔔 baqi bahar request par dobara maange = ijazat dene walon ko yaad-dihani · hz-bahar v1.2 log   // v1.58 (14 Dec): hz-wa v1.14 — ⌛ bahar jane ki request 10 min tak jawab nahi = khud cancel   // v1.57 (14 Dec): 🛒 purchase tasveer par malik ka reply 'Ok' = POS post + ✔ bill check (pur-ok.js)   // v1.55 (11 Dec raat): 🔒 sig-quiet.js — libsignal ka 'Closing session' / 'Removing old closed session' poora SessionEntry (privKey, rootKey) log mein chhapta tha (wa-out-log mein 7606 dafa) — ab chhupa, sirf ginti   // v1.54 (10 Dec, GHALTI): jura link = registered YA account (linkedOf) — QR / naye PIN wala link tootne par ruk jata   // v1.53 (9 Dec): hz-card v1.8 (🌅 subah paigham larkon ko) — yeh file sirf dobara shuru ke liye chhui   // v1.52 (9 Dec): 📄 pf = wa-media ki bp-*.pdf (raat-report ki ghante wali PDF + tasveerein — Firestore 1 MB se bari)   // v1.51 (9 Dec): hz-wa v1.8 — card ki tasveer larkon ke number par   // v1.50 (6 Dec): hazri ke paigham (larka / ijazat dene wala) 0.3 s faasla (pehle 0.6) + hz-wa v1.7 (request pehle, ijazat nama pehle, sab ek saath)   // v1.48 (2 Dec): 🖨 Business phone par gahak ki chat mein parchi par apna reply 'print' / 'print auto' = A4 + Print auto (ownPrint, gahak = usi chat ka number)   // v1.47 (2 Dec): 👥 gate pass / transfer note group mein + group mein reply 1 / 2 · 🛒 purchase PDF (pur-wa)   // v1.46 (2 Dec): 📦 TN WhatsApp (tn-wa.js) — godam ke number par transfer note, reply 1 / 2 (sirf jis ko paigham gaya) · pdf-lines (lines wali PDF)   // v1.45 (1 Dec raat): kh-wa v1.18 — 'reports' menu 9 = 📋 Stock report (ginti PDF), sirf malik + ginti report wale number
const NM = (() => { try { return require('./net-mode.js'); } catch (e) { return { hs: () => false, say: () => '', onChange: () => () => {} }; } })();   // v2.423.0: 📶 hotspot par camera ka kaam nahi
const MODS = path.join(DIR, 'wa-mods'), AUTH_DIR = path.join(DIR, 'wa-auth-out'), PKG = '@whiskeysockets/baileys';
// v2.54 / wa-out v1.54 (10 Dec 2026, GHALTI): Baileys ka naya version creds.registered KABHI true nahi karta (QR / PIN dono) — jura hua link pehchanna = registered YA account (pairing kamyab hote hi account banta hai)
const linkedOf = st => !!(st && st.creds && (st.creds.registered || st.creds.account));
const log = (...a) => console.log(`[${new Date().toLocaleTimeString()}]`, ...a);
const within = (p, ms, what) => { let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(Error(`${what} ${Math.round(ms / 1000)} sec mein nahi hua`)), ms); })]).finally(() => clearTimeout(t)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dayOf = t => new Date(Number(t) + 5 * 3600000).toISOString().slice(0, 10);   // Pakistan din
function normPh(x) {
  let s = String(x ?? '').trim(); if (!s) return '';
  if (s.includes('@')) s = s.split('@')[0].split(':')[0];
  let d = s.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);   // v1.6: 0092… / 00966… → country code se
  if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2);
  else if (d.length === 10 && d.startsWith('3')) d = '0' + d;
  return d;
}
const isMob = p => /^03\d{9}$/.test(String(p || ''));
const isIntl = p => /^[1-9]\d{9,12}$/.test(String(p || '')) && !/^92/.test(String(p || ''));   // bahar ka number country code ke saath (Saudi 9665…, UAE 9715…) — malik 10 Nov: gahak 966553042418 ko paigham nahi gaya
const okPh = p => isMob(p) || isIntl(p);
const phPretty = p => isMob(p) ? p.slice(0, 4) + '-' + p.slice(4) : isIntl(p) ? '+' + p : String(p || '');
const jidOf = p => (isMob(p) ? '92' + String(p).slice(1) : String(p)) + '@s.whatsapp.net';
const DEF = { on: true, lim: 150, gap: 8 };
function cfgOf(d) { d = d || {}; return { on: d.on !== false, lim: Math.max(10, Math.min(500, Number(d.lim) || DEF.lim)), gap: Math.max(3, Math.min(60, Number(d.gap) || DEF.gap)) }; }
// v1.5: 🚚 delivery ka hisaab (malik ki misal: aana-jana 30 km, 1 litre = 30 km, petrol 400, nafa 75% → Rs 700)
const DLV_DEF = { on: true, pet: 400, kml: 30, naf: 75, min: 100, max: 80, gol: 50 };
function dlvCfgOf(d) {
  d = d || {}; const n = (k, lo, hi) => { const v = Number(d[k]); return Number.isFinite(v) && v >= lo && v <= hi ? v : DLV_DEF[k]; };
  const la = Number(d.shop && d.shop.lat), lo = Number(d.shop && d.shop.lng);
  return { on: d.on !== false, shop: Number.isFinite(la) && Number.isFinite(lo) && la && lo ? { lat: la, lng: lo } : null, pet: n('pet', 1, 5000), kml: n('kml', 1, 200), naf: n('naf', 0, 500), min: n('min', 0, 100000), max: n('max', 1, 2000), gol: n('gol', 1, 1000), boy: normPh(d.boy || '') };
}
function hav(a, b) { const r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); }
function dlvCalc(c, km) {
  const rt = Math.round(km * 2 * 10) / 10, cost = Math.round(rt / c.kml * c.pet), raw = cost * (1 + c.naf / 100);
  return { rt, cost, chg: Math.max(c.min, Math.ceil(raw / c.gol - 1e-9) * c.gol), far: rt > c.max };
}
module.exports = { normPh, isMob, jidOf, cfgOf, dlvCfgOf, dlvCalc, hav };
if (require.main === module) {
  const lock = net.createServer();
  lock.once('error', () => { console.log(`[${new Date().toLocaleTimeString()}] wa-out pehle se chal raha hai (lock 47842) — purana atka ho to doctor .alive dekh kar dobara chalata hai.`); process.exit(3); });
  lock.listen(LOCK_PORT, '127.0.0.1', () => main().catch(e => { log('❌ ' + (e.stack || e.message || e)); setTimeout(() => process.exit(1), 5000); }));
}

async function main() {
  log(`wa-out v${VER} shuru — gahak ko WhatsApp parchi (naya number)`);
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore, FieldValue } = require('firebase-admin/firestore');
  if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
  const db = getFirestore(), biz = db.collection('businesses').doc(BUSINESS_ID), BA = biz.collection('blueAccess'), Q = biz.collection('waOut');
  const LINK = BA.doc('waLinkOut');
  let L = { st: 'off', qr: '', code: '', me: '', err: '', cmd: 0, day: '', n: 0 }, lw = Promise.resolve(), lastW = 0;
  try { const x = await LINK.get(); if (x.exists) { const d = x.data() || {}; L.cmd = Number(d.cmd) || 0; L.me = String(d.me || ''); L.day = String(d.day || ''); L.n = Number(d.n) || 0; L.vday = String(d.vday || ''); L.vk = Number(d.vk) || 0; L.vn = Number(d.vn) || 0; } } catch (e) { log('⚠️ waLinkOut: ' + e.message); }
  const setLink = p => { Object.assign(L, p || {}); L.at = Date.now(); L.host = os.hostname(); L.ver = VER; const snap = { ...L }; lastW = Date.now(); lw = lw.then(() => LINK.set(snap)).catch(e => log('⚠️ waLinkOut likha nahi: ' + e.message)); };
  let cfg = cfgOf(null);
  BA.doc('waOutCfg').onSnapshot(s => { cfg = cfgOf(s.exists ? s.data() : null); log(`⚙️ ${cfg.on ? 'chalu' : 'BAND'} · hadd ${cfg.lim}/din · faasla ${cfg.gap} s`); }, e => log('⚠️ waOutCfg: ' + e.message));

  // ---------- Baileys (wa-mods — wa-parchi.js install karti hai) ----------
  let B;
  try { B = await import(pathToFileURL(require.resolve(PKG, { paths: [MODS] })).href); }
  catch (e) { log('⏳ WhatsApp package (wa-mods) abhi nahi — wa-parchi.js lagati hai; 30 s baad dobara'); setLink({ st: 'off', err: 'PC par WhatsApp package abhi nahi (wa-parchi pehle chale)' }); setTimeout(() => process.exit(0), 5000); return; }
  const makeWASocket = B.default || B.makeWASocket;
  let pino = null; try { pino = require(require.resolve('pino', { paths: [MODS] })); } catch {}
  const quiet = { level: 'silent', trace() {}, debug() {}, info() {}, warn() {}, error() {}, fatal() {}, child() { return quiet; } };
  const logger = pino ? pino({ level: 'silent' }) : quiet;
  let version = null, sock = null, gen = 0, retry = 0, retryT = null, pair = '', pairAsked = false, v405 = 0;
  const has = () => fs.existsSync(path.join(AUTH_DIR, 'creds.json'));
  // v1.40 (1 Dec, sab WhatsApp par 405 subah 5:19 se): WhatsApp ne Baileys master ka purana version (2.3000.1043857760) rok diya. Ab version = WhatsApp Web (sw.js) · Baileys master · pakka naya — teeno mein se SAB SE NAYA; 405 par / 6 ghante baad dobara.
  const VER_MIN = [2, 3000, 1056491763];
  let verAt = 0;
  async function pickVer() {
    let best = VER_MIN, src = 'pakka';
    for (const [nm, f] of [['WhatsApp Web', B.fetchLatestWaWebVersion], ['Baileys', B.fetchLatestBaileysVersion]]) {
      if (typeof f !== 'function') continue;
      try { const v = await within(f(), 10000, 'WA version'); if (v && v.isLatest && Array.isArray(v.version) && Number(v.version[2]) > Number(best[2])) { best = v.version.map(Number); src = nm; } } catch {}
    }
    verAt = Date.now(); log(`🔖 WhatsApp version ${best.join('.')} (${src})`); return best;
  }
  const wipe = () => { try { fs.rmSync(AUTH_DIR, { recursive: true, force: true }); } catch (e) { log('⚠️ wa-auth-out nahi mita: ' + e.message); } };
  const end = () => { gen++; clearTimeout(retryT); const x = sock; sock = null; try { x && x.end(undefined); } catch {} };
  async function connect(why) {
    end(); const my = gen;
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state, saveCreds } = await B.useMultiFileAuthState(AUTH_DIR);
    if (!version || Date.now() - verAt > 6 * 3600000) version = await pickVer();   // v1.40: 405 = purana version
    if (my !== gen) return;
    log(`📲 bhejne wala number jor raha hai (${why || 'shuru'})${linkedOf(state) ? '' : ' — QR / code banega'}`);
    const s = makeWASocket({ auth: state, logger, browser: B.Browsers.windows('Chrome'), markOnlineOnConnect: false, syncFullHistory: false, shouldSyncHistoryMessage: () => false,
      shouldIgnoreJid: j => !/@(s\.whatsapp\.net|lid)$/.test(String(j || '')), generateHighQualityLinkPreview: false, connectTimeoutMs: 30000, getMessage: async () => undefined, ...(version ? { version } : {}) });   // v1.5: group / status / channel kabhi nahi; 1:1 mein sirf location (onMsgs)
    sock = s;
    s.ev.on('creds.update', saveCreds);
    s.ev.on('messages.upsert', u => { if (my === gen && u && (u.type === 'notify' || u.type === 'append')) onMsgs(u.messages, s, u.type).catch(e => log('⚠️ location: ' + e.message)); });   // v1.19: 'append' sirf apne 'bill' reply ke liye (neeche)
    s.ev.on('connection.update', u => { if (my === gen) onConn(u, s, state).catch(e => log('⚠️ link: ' + e.message)); });
    ruke(s, my);
  }
  // v1.80: dobara jurne par WhatsApp 'jhalak' de kar ruke paigham na bheje (13 Dec ki wa-parchi wali baat) to wohi darkhwast dobara — Baileys ka apna stanza, naya hukum nahi
  function ruke(s, my) {
    let jh = 0, bas = false, kab = Date.now(), n = 0, khula = 0;
    try {
      s.ws.on('CB:ib,,offline_preview', () => { jh = 1; }); s.ws.on('CB:ib,,offline', () => { bas = true; });
      for (const t of ['message', 'receipt', 'notification']) s.ws.on('CB:' + t, () => { kab = Date.now(); });
    } catch (e) { log('⚠️ ruke paigham: ' + e.message); return; }
    s.ev.on('connection.update', u => { if (u && u.connection === 'open') khula = Date.now(); });
    const t = setInterval(() => {
      if (my !== gen || bas || n >= 8) { clearInterval(t); return; }
      if (!jh || !khula || Date.now() - khula < 10000 || Date.now() - kab < 8000 || typeof s.sendNode !== 'function') return;
      n++; kab = Date.now(); Promise.resolve(s.sendNode({ tag: 'ib', attrs: {}, content: [{ tag: 'offline_batch', attrs: { count: '100' } }] })).then(() => log(`📨 ruke paigham dobara maange (${n})`)).catch(e => log('⚠️ ruke paigham: ' + e.message));
    }, 3000);
  }
  async function onConn(u, s, state) {
    if (u.qr && pair) {
      if (!pairAsked) { pairAsked = true; try { const code = String(await within(s.requestPairingCode(pair), 20000, 'pairing code') || '').toUpperCase(); setLink({ st: 'code', qr: '', code: code.length === 8 ? code.slice(0, 4) + '-' + code.slice(4) : code, codeFor: '0' + pair.slice(2), err: '' }); log('🔢 pairing code app mein'); } catch (e) { setLink({ st: 'error', err: 'Code nahi bana: ' + String(e.message).slice(0, 100) }); } }
    } else if (u.qr) { setLink({ st: 'qr', qr: u.qr, code: '', err: '' }); log('🔳 naya QR — app ⚙️ mein'); }
    if (u.connection === 'open') { retry = 0; v405 = 0; pair = ''; L.code = ''; const me = normPh((s.user && s.user.id) || ''); setLink({ st: 'open', qr: '', me, err: '' }); log(`🟢 bhejne wala number jur gaya — ${phPretty(me)}`); kick(); setTimeout(() => grpList('jura'), 8000); }
    if (u.connection !== 'close') return;
    const code = Number(u.lastDisconnect && u.lastDisconnect.error && u.lastDisconnect.error.output && u.lastDisconnect.error.output.statusCode) || 0, R = B.DisconnectReason;
    end();
    if (code === R.loggedOut) { log('🔴 link hat gaya (logout)'); wipe(); setLink({ st: 'off', qr: '', me: '', err: 'Link hat gaya — dobara jorna ho to 🔢 Code / 🔳 QR' }); return; }
    if (code === R.restartRequired) { connect('jorne ke baad').catch(e => log('⚠️ ' + e.message)); return; }
    if (code === 405) { version = null; v405++;   // v1.40: purana version — naya la kar dobara (jorna ho to code / QR ka intezar wahi rehta hai)
      if (!linkedOf(state) && v405 <= 3) { pairAsked = false; setLink({ st: 'off', qr: '', code: '', err: 'WhatsApp ne purana version roka (405) — naye version se dobara…' }); log('🟠 405 — naye version se dobara (jorna)'); retryT = setTimeout(() => connect('405 · naya version').catch(e => log('⚠️ ' + e.message)), 5000); return; } }
    if (!linkedOf(state)) { const wasCode = !!pair; pair = ''; setLink({ st: 'off', qr: '', code: '', err: code === 405 ? 'WhatsApp abhi bhi version rok raha hai (405) — 10 min baad dobara dabayein' : (wasCode ? 'Code' : 'QR') + ' ka waqt khatam — dobara dabayein' }); log('⏸ jorna nahi hua (' + (code || '?') + ')'); return; }
    if (code === R.connectionReplaced) { setLink({ st: 'error', qr: '', err: 'Yahi link kisi aur jagah bhi chal raha hai — 10 min baad dobara' }); retryT = setTimeout(() => connect('replaced').catch(() => {}), 10 * 60000); return; }
    const wait = (code === 405 ? [2, 5, 10, 30, 60, 120, 300] : [2, 4, 8, 15, 20, 30, 30])[Math.min(retry++, 6)];   // v1.80: net aate hi jure (pehle 5 min tak der)
    setLink({ st: 'closed', qr: '', err: code === 405 ? 'WhatsApp ne purana version roka (405) — PC khud naya version la raha hai, Code / QR mat dabayein' + ` · ${wait} sec` : `Rabta toota (${code || '?'}) — ${wait} sec mein dobara` }); log(`🟠 rabta toota (${code || '?'}) — ${wait} sec`);
    retryT = setTimeout(() => connect('dobara').catch(e => log('⚠️ ' + e.message)), wait * 1000);
  }
  async function doCmd(c, ph) {
    log('🔗 app ka hukum: ' + c);
    if (c === 'link' && sock && L.st === 'open') { setLink({}); return; }
    if (c === 'code') {
      if (!isMob(ph || '')) { setLink({ st: 'error', err: 'Number ghalat — 03xx-xxxxxxx' }); return; }
      if (sock && L.st === 'open') { try { await within(sock.logout(), 15000, 'logout'); } catch {} }
      end(); wipe(); pair = '92' + ph.slice(1); pairAsked = false;
      setLink({ st: 'off', qr: '', code: '', me: '', err: 'Code ban raha hai…' });
      await connect('app: code'); return;
    }
    pair = ''; pairAsked = false;
    if (c !== 'link' || !has()) { if (sock && L.st === 'open' && c !== 'link') { try { await within(sock.logout(), 15000, 'logout'); } catch {} } end(); if (c !== 'link') wipe(); }
    setLink({ st: 'off', qr: '', me: c === 'link' ? L.me : '', err: c === 'logout' ? '' : 'Jor raha hai / naya QR…' });
    if (c === 'logout') return;
    await connect('app: ' + c);
  }
  BA.doc('waCmdOut').onSnapshot(x => {
    if (!x.exists) return; const d = x.data() || {}, at = Number(d.at) || 0, c = String(d.do || '');
    log(`📨 waCmdOut: ${c} at=${at} (pehle ${L.cmd})`);
    if (!at || at === L.cmd || !/^(relink|logout|link|code)$/.test(c)) return;
    const age = Date.now() - (x.updateTime ? x.updateTime.toMillis() : at);
    L.cmd = at; setLink({});
    if (age > 10 * 60000) return;
    doCmd(c, normPh(d.ph || '')).catch(e => { log('⚠️ hukum: ' + e.message); setLink({ st: 'error', err: String(e.message).slice(0, 140) }); });
  }, e => log('⚠️ waCmdOut: ' + e.message));

  // ---------- 📤 bhejna — queue (waOut st 'new'), ek waqt ek, beech mein GAP ----------
  const LOGD = BA.doc('waOutLog');
  let logL = null, lgw = Promise.resolve();
  async function addLog(row) {
    if (!logL) { try { const s = await LOGD.get(); logL = (s.exists && Array.isArray(s.data().L)) ? s.data().L : []; } catch { logL = []; } }
    logL = logL.concat([row]).slice(-60);
    const snap = logL.slice(); lgw = lgw.then(() => LOGD.set({ L: snap, at: Date.now() })).catch(e => log('⚠️ waOutLog: ' + e.message));
  }
  const pend = new Map(); let lastSent = 0, lastFast = 0, lastGrp = 0; const jidOk = new Map();
  // v1.35: DO LINES — 't' = tez likhai (gate pass + us ka jawab, malik / Mubeen / jure number ka text) · 'm' = video / tasveer / group / gahak.
  //   Dono saath chalti hain (Baileys ek waqt mein kai sendMessage le leta hai) — 14 MB ki video upload ho rahi ho tab bhi gate ka jawab seconds mein.
  const LN = { t: { busy: false, at: 0, nm: 'tez line' }, m: { busy: false, at: 0, nm: 'video / gahak line' } };
  try { ZINDA.setIdle && ZINDA.setIdle(() => !LN.t.busy && !LN.m.busy); } catch {}   // v1.42: dobara shuru se pehle chalta paigham poora
  const hsHeld = new Set(); let hsSaid = 0;   // v1.42: 📶 hotspot par ruki videos (in ki 6 ghante wali hadd 48 ghante)
  const hsHold = i => { if (!NM.hs()) return false; hsHeld.add(i); if (hsHeld.size > 3000) hsHeld.delete(hsHeld.values().next().value); if (Date.now() - hsSaid > 10 * 60000) { hsSaid = Date.now(); log('📱 ' + (NM.say() || 'hotspot') + ' — videos WiFi aane tak ruki'); } return true; };
  const inF = new Set(), gone = new Map(), nxAt = new Map(), gpWid = new Map();
  const vAdd = bytes => { const dd = dayOf(Date.now()); if (L.vday !== dd) { L.vday = dd; L.vk = 0; L.vn = 0; } L.vk = (Number(L.vk) || 0) + Math.round(bytes / 1024); L.vn = (Number(L.vn) || 0) + 1; };
  let vBg = null;   // v1.35: waqt khatam wali video ki upload peeche chal rahi = agli video tab tak nahi (internet do mein na bate); 10 min baad khud saaf   // inF = abhi bhej rahe · gone = bhej diya (der se aaya snapshot dobara na bheje) · nxAt = dobara koshish ka waqt · gpWid = gate paigham ka WhatsApp id -> gate pass
  const goneSet = id => { gone.set(id, Date.now()); if (gone.size > 800) { const lim = Date.now() - 20 * 60000; for (const [k, t] of gone) if (t < lim) gone.delete(k); } };
  const plainOf = d => !d.vf && !d.pf && (!d.im || d.tl === 1) && !d.au && !d.doc && !d.loc;   // v1.66: tl 1 = chhoti tasveer (wholesale bill) bhi tez line mein — videos ke peeche nahi
  // v1.28: 👥 group (bill-clip v2.9) — jid ki shakal pakki, warna kuch nahi
  const grpOf = d => { const g = String((d && d.grp) || ''); return /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(g) ? g : ''; };
  async function grpList(why) {   // app ⚙️ 'Group videos' mein chunne ke liye — sirf naam / ginti, paigham nahi
    if (!sock || L.st !== 'open') return;
    try {
      const all = await within(sock.groupFetchAllParticipating(), 30000, 'groups ki list');
      const rows = Object.values(all || {}).map(g => [String(g.id || ''), String(g.subject || '').slice(0, 60), Array.isArray(g.participants) ? g.participants.length : 0, g.announce ? 1 : 0]).filter(r => /@g\.us$/.test(r[0])).sort((a, b) => a[1].localeCompare(b[1])).slice(0, 200);
      await BA.doc('waOutGroups').set({ j: JSON.stringify(rows), n: rows.length, at: Date.now(), err: '', why: String(why || '').slice(0, 20), me: String(L.me || '') });   // v1.35: me = Business number (app dikhaye: 'yehi number group mein add karein')
      log(`👥 ${rows.length} group ki list (${why})`);
    } catch (e) { log('⚠️ groups: ' + e.message); try { await BA.doc('waOutGroups').set({ err: String(e.message || e).slice(0, 120), at: Date.now() }, { merge: true }); } catch {} }
  }
  let grpReq = 0; BA.doc('waOutGroupsReq').onSnapshot(sn => { const t = Number(((sn.exists && sn.data()) || {}).at) || 0; if (t > grpReq) { const first = !grpReq; grpReq = t; if (!first || Date.now() - t < 5 * 60000) grpList('app'); } }, e => log('⚠️ waOutGroupsReq: ' + e.message));
  setInterval(() => { if (sock && L.st === 'open') grpList('waqt'); }, 15 * 60000);   // v1.35: naya group (Business number add hua) app ki list mein khud — 🔄 ka intezar nahi
  let smSet = new Set(); BA.doc('larkaWa').onSnapshot(sn => { const d = (sn.exists && sn.data()) || {}, o = new Set(); if (d.on === true && d.m && typeof d.m === 'object') for (const v of Object.values(d.m)) for (const p of String(v || '').split(/[,;\/\n]+/).map(normPh)) if (isMob(p)) o.add(p); smSet = o; }, () => {});
  const isSm = d => !!d && d.kind === 'sm' && smSet.has(normPh(d.to));
  const isHz = d => { try { return !!d && d.kind === 'hz' && !!HZ && !!HZ.isStaff && HZ.isStaff(normPh(d.to)); } catch { return false; } };   // v1.38: apna larka (hazri ke code wala)
  const isFast = d => { try { return !!((KHW && KHW.who && KHW.who(normPh(d.to))) || (d && (d.kind === 'gate' || d.kind === 'tn')) || isSm(d) || isHz(d)); } catch { return false; } };   // v1.15 (13 Nov, malik: 'WhatsApp ke jawab mein time lag raha hai'): apne (malik / Mubeen / jure) number = line mein aage, gahak wala faasla nahi
  const tLane = d => !!d && plainOf(d) && (grpOf(d) ? d.kind === 'gate' || d.kind === 'tn' : isFast(d));   // v1.68: group ka gate pass bhi tez line (pehle group = video wali line, 14 MB ki video ke peeche ruk jata)   // v1.35: tez line sirf LIKHAI — tasveer / video wala apna paigham 'm' line mein (sab se aage)
  // ---------- v1.5: 🚚 DELIVERY ----------
  const CUST_F = path.join(DIR, 'wa-out-cust.json'), DQ = biz.collection('deliveryReq');
  let CU = {}; try { CU = JSON.parse(fs.readFileSync(CUST_F, 'utf8')) || {}; } catch {}
  const custSave = () => { const lim = Date.now() - 26 * 3600000; for (const k of Object.keys(CU)) if (!(Number(CU[k].at) > lim)) delete CU[k]; try { fs.writeFileSync(CUST_F, JSON.stringify(CU)); } catch {} };
  let dcfg = dlvCfgOf(null), WP = { mk: '03450412515', mb: '03462901193' };
  BA.doc('deliveryCfg').onSnapshot(s => { dcfg = dlvCfgOf(s.exists ? s.data() : null); log(`🚚 delivery ${dcfg.on ? 'chalu' : 'BAND'} · dukan ${dcfg.shop ? 'set' : 'NAHI set'} · petrol ${dcfg.pet} · ${dcfg.kml} km/litre · nafa ${dcfg.naf}% · boy ${dcfg.boy ? phPretty(dcfg.boy) : '—'}`); }, e => log('⚠️ deliveryCfg: ' + e.message));
  BA.doc('waParchi').onSnapshot(s => { const d = (s.exists && s.data()) || {}; const f = Array.isArray(d.prFrom) ? d.prFrom.map(normPh).filter(isMob) : [], t = Array.isArray(d.prTo) ? d.prTo.map(normPh).filter(isMob) : []; WP = { mk: f[0] || '03450412515', mb: t[0] || '03462901193' }; }, e => log('⚠️ waParchi: ' + e.message));
  const bareJ = j => String(j || '').split('@')[0].split(':')[0];
  async function fromNum(m, s) {
    const k = m.key || {};
    for (const j of [k.remoteJidAlt, k.senderPn, k.remoteJid]) if (j && /@s\.whatsapp\.net$/.test(j)) return normPh(j);
    const lid = [k.remoteJid, k.remoteJidAlt].find(j => j && /@lid$/.test(j)); if (!lid) return '';
    try { const pn = await s.signalRepository.lidMapping.getPNForLID(lid); if (pn) return normPh(pn); } catch {}
    for (const pn of Object.keys(CU)) { try { const l2 = await s.signalRepository.lidMapping.getLIDForPN(jidOf(pn)); if (l2 && bareJ(l2) === bareJ(lid)) return pn; } catch {} }
    return '';
  }
  // v1.47: 👥 group ka paigham — bhejne wale ka number (participant) + naam (pushName). Number na mile = sirf naam.
  const isGrpJ = j => /@g\.us$/.test(String(j || ''));
  async function grpFrom(m, s) {
    const k = m.key || {};
    for (const j of [k.participantAlt, k.participantPn, k.participant]) if (j && /@s\.whatsapp\.net$/.test(j)) return normPh(j);
    const lid = [k.participant, k.participantAlt].find(j => j && /@lid$/.test(j)); if (!lid) return '';
    try { const pn = await s.signalRepository.lidMapping.getPNForLID(lid); if (pn) return normPh(pn); } catch {}
    return '';
  }
  const grpName = (m, num) => String((m && m.pushName) || '').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30) || (num ? phPretty(num) : 'Group');
  // v1.7 (12 Nov): 🔢 KHARCHA WHATSAPP SE — ijazat wale number (kh-wa.js: malik / Mubeen / khWa.allow) ka paigham jo 3 hindson se shuru ho. Baqi har paigham pehle jaisa chhor diya jata hai (na parha, na log).
  let KHW = null; try { KHW = require('./kh-wa.js')({ biz, log }); if (KHW.startRem) KHW.startRem(); } catch (e) { log('⚠️ kh-wa.js nahi chala: ' + e.message); }
  let TNW = null; try { TNW = require('./tn-wa.js')({ biz, log, FieldValue }); } catch (e) { log('⚠️ tn-wa.js nahi chala: ' + e.message); }   // v1.46: 📦 transfer note ka jawab   // v1.13: 🔔 roz ke reminder isi service se (ek hi jagah)
  // v1.18 (13 Nov, malik: "gate pass ka system bhi WhatsApp par · item name, bill number · 1 de diya · 2 nahi diya · sirf wohi numbers jo main joron · sab godam"):
  //   🚪 GATE PASS — gatePass/<SaleID> (gate-pass.js likhta hai) POSTED hote hi (ps 2, off nahi, post ON ke baad + 3 ghante ke andar) blueAccess/gpWa.nums ke har number ko
  //   waOut gp-<SaleID>-<number> (create = dohra kabhi nahi). Jawab SIRF usi paigham par REPLY mein '1' / '2', SIRF unhi numbers se: 1 = har baqi line g.<k> {n, q, t} (app ki tick jaisa) ·
  //   2 = nd {n, t} + malik ko khabar. Cancel / un-post = gpx- '⛔ maal mat dein'. Kisi aur number / kisi aur paigham ko yeh hissa nahi chhoota.
  const GP = biz.collection('gatePass'); let gpw = { on: false, since: 0, nums: [], g: '', gn: '' }, gpMalik = '03450412515', gpStop = null, gpDay = '';
  const gpRev = new Map();   // v1.69: 🔁 bill id -> aakhri gate pass ki id ka dum ('' pehli dafa, '-r<waqt>' dobara post)
  const gpSent = new Set(), gpOffd = new Set(), gpMk = new Set();   // v1.68: gpMk = tasveer ban rahi
  // v1.35: ban gaya to seedha line mein bhi (snapshot ka intezar nahi) — dohra nahi: gone / inF / pend.has
  const gpPut = (id, x) => { const doc = { st: 'new', at: Date.now(), eid: id, ...x }; return Q.doc(id).create(doc).then(() => { if (!gone.has(id) && !pend.has(id)) { pend.set(id, doc); kick(); } }).catch(e => { if (!/already exists/i.test(String(e.message))) log('⚠️ waOut ' + id + ': ' + e.message); }); };
  let GPIC = null; try { GPIC = require('./gate-pic.js'); GPIC.watch(db, BUSINESS_ID, log); } catch (e) { log('⚠️ gate-pic.js nahi chala: ' + e.message + ' — gate pass likhai mein'); }   // v1.68: Urdu naam (urduNames) yahin se taza
  const gpNo = d => String((d && d.no) || '').replace(/^0+/, '') || '?';
  const gpNum = n => String(Math.round((Number(n) || 0) * 1000) / 1000);
  const gpQty = (q, pk) => { q = Number(q) || 0; pk = Number(pk) || 0; if (pk > 1) { const c = Math.floor(q / pk + 1e-9), p = Math.round((q - c * pk) * 1000) / 1000; return c && p ? `${gpNum(c)} ctn + ${gpNum(p)} pcs` : c ? `${gpNum(c)} ctn` : `${gpNum(p)} pcs`; } return `${gpNum(q)} pcs`; };
  function gpText(d, again) {
    const L = again && GPIC && GPIC.baqiLines ? GPIC.baqiLines(d) : Array.isArray(d.l) ? d.l : [], gn = d.gn || {}, by = new Map();
    for (const x of L) { const g = String(x.g == null ? '' : x.g); if (!by.has(g)) by.set(g, []); by.get(g).push(x); }
    let t = `🚪 *${again ? 'NAYA ' : ''}Gate pass #${gpNo(d)}*${again ? ' (bill dobara post hua — jo de chuke woh dobara mat dein)' : ''}\n👤 ${String(d.p || 'Customer').slice(0, 60)}`;
    for (const [g, ls] of by) { t += `\n\n🏬 *${String(gn[g] || ('Godam ' + g)).slice(0, 40)}*`; for (const x of ls) t += `\n• ${String(x.n || '?').slice(0, 60)} — *${gpQty(x.q, x.pk)}*`; }
    return t + '\n\nIsi paigham par *reply* mein likhein:\n*1* = de diya\n*2* = nahi diya';
  }
  async function gpDoc(id, d) {
    try {
      if (!gpw.on || !(gpw.nums.length || gpw.g) || !d) return;   // v1.47: group ho to numbers ki zaroorat nahi
      if (d.off || Number(d.ps) !== 2) {   // cancel / un-post — sirf jis ka paigham ja chuka
        if (!gpSent.has(id) || gpOffd.has(id)) return; gpOffd.add(id); if (gpMk.has(id)) return;   // v1.68: abhi gaya hi nahi — tasveer ke baad ruk jayega
        const xt = `⛔ *گیٹ پاس ${gpNo(d)}* ${d.off ? 'کینسل ہو گیا ہے' : 'کا بل واپس کھل گیا ہے'}\n*مال مت دیں*\nاگر دے چکے ہیں تو مالک کو بتائیں۔`;   // v1.68: Urdu
        const rv = gpRev.get(id) || '', xk = { kind: 'gate', txt: xt, gpo: String(id), gpd: gpDay };   // v1.69: gpo = PC dobara chale to bhi yaad ke cancel ho chuka
        if (gpw.g) await gpPut(`gpx-${id}-g-${Number(d.at) || 0}`, { grp: gpw.g, nm: gpw.gn || 'Group', ...xk, rq: `gp-${id}-g${rv}` });   // v1.47: 👥 group
        else for (const a of gpw.nums) await gpPut(`gpx-${id}-${a.p}-${Number(d.at) || 0}`, { to: a.p, nm: a.n, ...xk, rq: `gp-${id}-${a.p}${rv}` });
        log(`🚪 gate pass ${id} cancel / un-post ki khabar`); return;
      }
      // v1.69 (22 Dec): 🔁 pehle gaya -> un-post / cancel ki khabar gayi -> ab DOBARA post = NAYA gate pass (nayi id). Jo item pehle 'de diya' ho chuke (wohi tadad) us mein nahi.
      const back = gpSent.has(id) && gpOffd.has(id), rv = back ? '-r' + Date.now().toString(36) : '';
      if (gpMk.has(id)) return;   // tasveer ban rahi — khatam hote hi neeche dobara dekhte hain
      if (gpSent.has(id) && !back) return;
      const pt = back ? Math.max(Number(d.pt) || 0, Number(d.at) || 0) : Number(d.pt) || 0; if (!pt || pt < gpw.since || Date.now() - pt > 3 * 3600000) { gpOffd.delete(id); return; }
      if (!Array.isArray(d.l) || !d.l.length) return;
      gpOffd.delete(id); gpSent.add(id);
      if (back && GPIC && GPIC.baqiLines && !GPIC.baqiLines(d).length) {
        gpRev.set(id, rv); const zt = `✅ *گیٹ پاس ${gpNo(d)}* کا بل دوبارہ پوسٹ ہو گیا ہے\n*سامان پہلے ہی دیا جا چکا ہے — دوبارہ مت دیں*`, zk = { kind: 'gate', txt: zt, gp: String(id), gpd: gpDay, gpr: rv };
        if (gpw.g) await gpPut(`gp-${id}-g${rv}`, { grp: gpw.g, nm: gpw.gn || 'Group', ...zk }); else for (const a of gpw.nums) await gpPut(`gp-${id}-${a.p}${rv}`, { to: a.p, nm: a.n, ...zk });
        log(`🔁 gate pass #${gpNo(d)} dobara post — sab pehle diya ja chuka, sirf khabar`); return;
      }
      const txt = gpText(d, back);
      // v1.68: 🖼 Urdu tasveer (1-2 s) — na bane = purani likhai. Banne ke dauran bill cancel / un-post ho gaya = mat bhejo (dobara post par naya jayega).
      const t0 = Date.now(); let pr = { im: [], err: 'gate-pic nahi' }; gpMk.add(id); try { if (GPIC) pr = await GPIC.pics(d, back); } finally { gpMk.delete(id); }
      if (gpOffd.has(id)) { if (!back) { gpSent.delete(id); gpOffd.delete(id); } log(`🚪 gate pass #${gpNo(d)} tasveer bante hi cancel — nahi bheja`); GP.doc(id).get().then(x => { const n = x.exists ? x.data() || {} : null; if (n && !n.off && Number(n.ps) === 2) return gpDoc(id, n); }).catch(() => {}); return; }   // v1.69: itni der mein phir post ho gaya to ab bhejo
      gpRev.set(id, rv);
      if (!pr.im.length) log(`🖼 gate pass #${gpNo(d)} ki tasveer nahi bani — likhai gayi: ${pr.err}`);
      const parts = pr.im.length ? pr.im.map((im, i) => ({ im, tl: 1, txt: '', qt: `🚪 گیٹ پاس ${gpNo(d)}`, at: t0 + i })) : [{ txt }], how = pr.im.length ? ` 🖼${pr.im.length} ${((Date.now() - t0) / 1000).toFixed(1)} s` : '';
      // aakhri safha (jis par 1 / 2 likha hai) = purani id 'gp-<id>-…' (cancel isi ka reply); pehle wale safhe '-s1', '-s2'
      const each = async (base, x) => { for (let i = 0; i < parts.length; i++) await gpPut(i === parts.length - 1 ? base : `${base}-s${i + 1}`, { ...x, kind: 'gate', gp: String(id), gpd: gpDay, ...(rv ? { gpr: rv } : {}), ...parts[i] }); };
      if (gpw.g) { await each(`gp-${id}-g${rv}`, { grp: gpw.g, nm: gpw.gn || 'Group' }); log(`${back ? '🔁 dobara post — NAYA ' : '🚪 '}gate pass #${gpNo(d)} -> 👥 ${gpw.gn || 'group'}${how}`); }   // v1.47: 👥 sirf group
      else { for (const a of gpw.nums) await each(`gp-${id}-${a.p}${rv}`, { to: a.p, nm: a.n }); log(`${back ? '🔁 dobara post — NAYA ' : '🚪 '}gate pass #${gpNo(d)} -> ${gpw.nums.length} number${how}`); }
    } catch (e) { log('⚠️ gate pass ' + id + ': ' + e.message); }
  }
  async function gpWatch() {
    const day = dayOf(Date.now());
    if (!gpw.on || !(gpw.nums.length || gpw.g)) { if (gpStop) { try { gpStop(); } catch {} gpStop = null; gpDay = ''; } return; }
    if (gpStop && gpDay === day) return;
    if (gpStop) { try { gpStop(); } catch {} gpStop = null; }
    gpDay = day;
    try { const old = await Q.where('gpd', '==', day).get(); const gA = new Map(), oA = new Map(); old.forEach(x => { const v = x.data() || {}, g = String(v.gp || ''), o = String(v.gpo || ''), at = Number(v.at) || 0;
      if (g) { gpSent.add(g); if (at >= (gA.get(g) || 0)) { gA.set(g, at); gpRev.set(g, String(v.gpr || '')); } } if (o && at >= (oA.get(o) || 0)) oA.set(o, at); });
      for (const [o, at] of oA) if (gpSent.has(o) && at > (gA.get(o) || 0)) gpOffd.add(o);   // v1.69: aakhri khabar 'maal mat dein' thi
    } catch (e) { log('⚠️ gate pass purane: ' + e.message); }
    gpStop = GP.where('day', '==', day).onSnapshot(sn => { for (const ch of sn.docChanges()) if (ch.type !== 'removed') gpDoc(ch.doc.id, ch.doc.data() || {}); }, e => { log('⚠️ gatePass: ' + e.message); gpStop = null; gpDay = ''; });
  }
  BA.doc('gpWa').onSnapshot(sn => { const d = (sn.exists && sn.data()) || {}; gpw = { on: d.on === true, since: Number(d.since) || 0, nums: (Array.isArray(d.nums) ? d.nums : []).map(a => ({ n: String((a && a.n) || '').slice(0, 30), p: normPh(a && a.p) })).filter(a => isMob(a.p)).slice(0, 10), g: grpOf({ grp: d.g }), gn: String(d.gn || '').slice(0, 60) }; gpWatch().catch(e => log('⚠️ gpWatch: ' + e.message)); }, e => log('⚠️ gpWa: ' + e.message));
  BA.doc('waParchi').onSnapshot(sn => { const d = (sn.exists && sn.data()) || {}; if (Array.isArray(d.prFrom) && d.prFrom[0] && isMob(normPh(d.prFrom[0]))) gpMalik = normPh(d.prFrom[0]); }, () => {});
  setInterval(() => { gpWatch().catch(() => {}); }, 60000);   // din badle / listener gire = dobara
  const gpNorm = t => String(t || '').replace(/[۱١]/g, '1').replace(/[۲٢]/g, '2');   // v1.68: Urdu keyboard ke hindse
  async function gpReply(m, c, tx, s) {   // true = yeh gate pass ka jawab tha (aage kuch nahi)
    tx = gpNorm(tx);
    if (!(gpw.nums.length || gpw.g) || !/^\s*[12]\s*$/.test(tx)) return false;
    const ctx = c.extendedTextMessage && c.extendedTextMessage.contextInfo, st = String((ctx && ctx.stanzaId) || ''); if (!st) return false;
    const gj = isGrpJ(m.key && m.key.remoteJid) ? String(m.key.remoteJid) : '';   // v1.47: 👥 group mein jawab
    let from = '', me = null;
    if (!gj) { from = await fromNum(m, s); me = gpw.nums.find(a => a.p === from); if (!me) return false; }
    let job = gpWid.get(st) || null;   // v1.35: pehle apni yaad (bheje gate paigham) — Firestore ka sawal sirf jab yaad mein na ho (PC dobara chala)
    if (!job) { try { const q = await Q.where('wid', '==', st).limit(1).get(); if (!q.empty) job = q.docs[0].data() || {}; } catch (e) { log('⚠️ gate jawab: ' + e.message); } }
    if (!job || job.kind !== 'gate' || !job.gp) return false;
    if (gj) { if (String(job.grp || '') !== gj) return false; from = await grpFrom(m, s); me = { n: grpName(m, from), p: from }; }   // v1.47: sirf isi group mein gaya gate paigham · koi bhi member
    const id = String(job.gp), ref = GP.doc(id), sn = await ref.get(), d = sn.exists ? sn.data() || {} : null, rid = 'gpr-' + String(m.key.id || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 40), say = txt => gpPut(rid, gj ? { grp: gj, nm: gpw.gn || 'Group', kind: 'gate', txt: txt + `\n👤 ${me.n}` } : { to: from, nm: me.n, kind: 'gate', txt });
    if (!d) { await say('✕ یہ گیٹ پاس اب نہیں ملا۔'); return true; }
    if (d.off || Number(d.ps) !== 2) { await say(`⛔ گیٹ پاس ${gpNo(d)} کینسل ہے — *مال مت دیں*`); return true; }
    if (tx.trim() === '1') {
      const g = d.g || {}, up = {}; let n = 0;
      for (const x of (Array.isArray(d.l) ? d.l : [])) if (x && x.k && (!g[x.k] || Number(g[x.k].q || 0) !== Number(x.q || 0))) { up['g.' + x.k] = { n: me.n || from, q: Number(x.q) || 0, t: FieldValue.serverTimestamp() }; n++; }
      if (d.nd) up.nd = FieldValue.delete();
      if (Object.keys(up).length) await ref.update(up);
      await say(n ? `✅ گیٹ پاس ${gpNo(d)} — *دے دیا* لکھ لیا (${n} آئٹم)` : `✅ گیٹ پاس ${gpNo(d)} پہلے سے دے دیا لکھا ہے۔`);
      log(`🚪 #${gpNo(d)} de diya — ${me.n} (${n})`);
    } else {
      await ref.update({ nd: { n: me.n || from, t: Date.now() } });
      await say(`❌ گیٹ پاس ${gpNo(d)} — *نہیں دیا* لکھ لیا۔ مالک کو خبر چلی گئی۔\nبعد میں دے دیں تو اسی تصویر کے جواب میں 1 لکھیں۔`);
      if (isMob(gpMalik) && (!from || gpMalik !== from)) await gpPut('gpn-' + rid.slice(4), { to: gpMalik, nm: 'Malik', kind: 'gate', txt: `✕ *Gate pass #${gpNo(d)}* NAHI diya — ${me.n}\n👤 ${String(d.p || 'Customer').slice(0, 60)} · ${(Array.isArray(d.l) ? d.l : []).length} item` });
      log(`🚪 #${gpNo(d)} NAHI diya — ${me.n}`);
    }
    return true;
  }
  // v1.8 (12 Nov, malik: "business number hi main — main ya Mubeen parchi isi par bhejein, wohi print kare, baqi cheezein bhi wohi handle kare · mera / Mubeen ka number juda ho ya na ho"):
  //   📥 INBOX — ijazat wale number (kh-wa who(): malik / Mubeen / khWa.allow) ki TASVEER ya chhota likha paigham (<= 60 harf) → waIn/<id> (+ _p<i> tasveer ke hisse) → wa-parchi.js usay parhta hai
  //   (Print / Print auto / start / bill — wohi purane qaide). Gahakon ke paigham ab bhi nahi parhe jate (sirf location). 30 min se purana nahi.
  const IN = biz.collection('waIn');
  const PDF_PR = /^\s*(?:auto\s*)?print\b/i, pdfOf = q => { const w = q && q.documentWithCaptionMessage && q.documentWithCaptionMessage.message, dm = (w && w.documentMessage) || (q && q.documentMessage) || null; return dm && (/pdf/i.test(String(dm.mimetype || '')) || /\.pdf$/i.test(String(dm.fileName || ''))) ? dm : null; };   // v1.56: 📄 PDF + Print
  async function inboxPut(m, c, img, tx, from, s, mt, nbuf) {
    const rid = String(m.key.id || ''), id = rid.replace(/[^A-Za-z0-9]/g, '').slice(0, 60); if (!id) return;
    const t0 = m.messageTimestamp, ts = Number(t0 && typeof t0 === 'object' ? (t0.toNumber ? t0.toNumber() : t0.low) : t0) * 1000 || Date.now(); if (Date.now() - ts > 30 * 60000) return;
    const ctx = (c.extendedTextMessage && c.extendedTextMessage.contextInfo) || (img && img.contextInfo) || null;
    const d = { st: 'new', at: ts, from, rid, nm: String(m.pushName || '').replace(/[|"]/g, ' ').slice(0, 40), tx: String(img ? img.caption || '' : tx).slice(0, 300), q: String((ctx && ctx.stanzaId) || ''), fw: !!(ctx && ctx.isForwarded), im: 0, n: 0 };
    if (!img && (/^\s*a\.?i\.?\s*$/i.test(String(tx || '')) || (OILM && from === WP.mk && OILM.RATE_RE.test(String(tx || '')))) && ctx && ctx.stanzaId && ctx.quotedMessage) {
      let qm = ctx.quotedMessage; qm = (qm.ephemeralMessage && qm.ephemeralMessage.message) || (qm.viewOnceMessage && qm.viewOnceMessage.message) || qm;
      const qi = qm.imageMessage || (qm.documentMessage && /^image\//i.test(String(qm.documentMessage.mimetype || '')) ? qm.documentMessage : null);
      if (qi) {
        try {
          if (Number(qi.fileLength) > 12 * 1024 * 1024) throw Error('tasveer 12 MB se bari');
          const fake = { key: { remoteJid: m.key.remoteJid, id: String(ctx.stanzaId), fromMe: false, participant: ctx.participant || undefined }, message: qm };
          const buf = await within(B.downloadMediaMessage(fake, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 60000, 'purani tasveer download'), P = 800000, n = Math.ceil(buf.length / P);
          for (let i = 0; i < n; i++) await IN.doc(id + '_p' + i).set({ b: buf.subarray(i * P, (i + 1) * P) });
          d.im = 1; d.n = n; d.mt = String(qi.mimetype || 'image/jpeg'); d.sz = buf.length; d.qi = 1;
        } catch (e) { d.err = 'purani tasveer WhatsApp se nahi mili (' + String((e && e.message) || e).slice(0, 60) + ') — photo dobara bhej kar saath ' + (/^\s*a/i.test(String(tx || '').trim()) && !/rate/i.test(tx) ? 'ai' : 'rate') + ' likhein'; }
      }
    }
    if (!img && PDF_PR.test(String(tx || '')) && ctx && ctx.stanzaId && ctx.quotedMessage) {   // v1.56: PDF par reply 'print'
      let qm = ctx.quotedMessage; qm = (qm.ephemeralMessage && qm.ephemeralMessage.message) || (qm.viewOnceMessage && qm.viewOnceMessage.message) || qm;
      const qd = pdfOf(qm);
      if (qd) {
        try {
          if (Number(qd.fileLength) > 12 * 1024 * 1024) throw Error('PDF 12 MB se bari');
          const fake = { key: { remoteJid: m.key.remoteJid, id: String(ctx.stanzaId), fromMe: false, participant: ctx.participant || undefined }, message: qm };
          const buf = await within(B.downloadMediaMessage(fake, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 90000, 'PDF download'), P = 800000, n = Math.ceil(buf.length / P);
          for (let i = 0; i < n; i++) await IN.doc(id + '_p' + i).set({ b: buf.subarray(i * P, (i + 1) * P) });
          d.im = 1; d.n = n; d.mt = 'application/pdf'; d.sz = buf.length; d.qi = 1;
        } catch (e) { d.err = 'PDF WhatsApp se nahi mili (' + String((e && e.message) || e).slice(0, 60) + ') — PDF dobara bhej kar saath Print likhein'; }
      }
    }
    if (img) {
      if (Number(img.fileLength) > 12 * 1024 * 1024) d.err = (mt ? 'PDF' : 'tasveer') + ' 12 MB se bari';
      else { const buf = nbuf || await within(B.downloadMediaMessage(m, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 60000, 'tasveer download'), P = 800000, n = Math.ceil(buf.length / P);
        for (let i = 0; i < n; i++) await IN.doc(id + '_p' + i).set({ b: buf.subarray(i * P, (i + 1) * P) });
        d.im = 1; d.n = n; d.mt = String(mt || img.mimetype || 'image/jpeg'); d.sz = buf.length; }
    }
    try { await IN.doc(id).create(d); log(`📥 inbox: ${phPretty(from)} ${img ? '🖼' : '💬'}`); } catch (e) { if (!/already exists/i.test(String(e.message || e))) throw e; }
  }
  // ---------- 🧾 v1.19: ONLINE ORDER -> POS BILL ----------
  //   Website (dukan/) order ke aakhir mein: "🔢 Dukan ka code: #NT 1024x2 88@0.5x3 =5830"  (POS ItemID x tadad · @wazan = packet / khula wazan · = website ka kul)
  //   Dukan ka banda (isi Business number se) us order par REPLY mein sirf "bill" likhe -> yahan appSales doc -> sale-post (pehle se chalta raasta) UN-POSTED bill + print.
  //   Hifazat: sirf fromMe · sirf reply · sirf jis order mein sahi #NT line · ek order = ek bill (doc id = order ka message id, create) · item website ke maal (cat) mein ho ·
  //   rate is line se NAHI (role 'staff' = sale-post POS ke rate lagata hai) · nateeja malik ko WhatsApp (gahak ko yahan se kuch nahi jata).
  const SALES = biz.collection('appSales'), WEBCAT = biz.collection('webDukan').doc('cat'), billBusy = new Set();
  const BILL_RE = /^\s*bill\s*$/i, NT_RE = /#NT((?:\s+\d{1,9}(?:@\d{1,3}(?:\.\d{1,3})?)?x\d{1,4}(?:\.\d{1,3})?){1,150})(?:\s+=(\d{1,9}))?/;
  function ntParse(text) {
    const m = NT_RE.exec(String(text || '')); if (!m) return null; const L = [];
    for (const t of m[1].trim().split(/\s+/)) { const x = /^(\d+)(?:@([\d.]+))?x([\d.]+)$/.exec(t); if (!x) return null;
      const q = Number(x[3]), w = x[2] ? Number(x[2]) : 0; if (!(q > 0 && q <= 9999) || (x[2] && !(w > 0 && w <= 100))) return null; L.push({ id: Number(x[1]), w, q }); }
    return L.length ? { L, tot: m[2] ? Number(m[2]) : 0 } : null;
  }
  const r3 = n => Math.round((Number(n) || 0) * 1000) / 1000, rsN = n => Math.round(Number(n) || 0).toLocaleString('en-US');
  function billLines(P, rows) {   // -> { lines } ya { miss: [item id] }  (rows = webDukan/cat ka maal)
    const C = new Map((Array.isArray(rows) ? rows : []).filter(Array.isArray).map(r => [Number(r[0]), r])), miss = P.L.filter(l => !C.has(l.id)).map(l => l.id);
    if (miss.length) return { miss };
    const M = new Map();
    for (const l of P.L) { const r = C.get(l.id), o = M.get(l.id) || { id: l.id, name: String(r[1] || '').slice(0, 80), qty: 0 }; o.qty = r3(o.qty + (l.w ? l.w * l.q : l.q)); M.set(l.id, o); }
    return { lines: [...M.values()] };
  }
  async function billTry(m, s) {
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage; if (!x || !BILL_RE.test(String(x.text || ''))) return;
    const ctx = x.contextInfo, st = String((ctx && ctx.stanzaId) || ''); if (!ctx || !st || !ctx.quotedMessage) return;
    if (/@g\.us$|@broadcast$|@newsletter$/.test(String(m.key.remoteJid || ''))) return;
    let qm = ctx.quotedMessage; qm = (qm.ephemeralMessage && qm.ephemeralMessage.message) || qm;
    const qt = String(qm.conversation || (qm.extendedTextMessage && qm.extendedTextMessage.text) || ''), P = ntParse(qt);
    const t0 = m.messageTimestamp, ts = Number(t0 && typeof t0 === 'object' ? (t0.toNumber ? t0.toNumber() : t0.low) : t0) * 1000 || Date.now(); if (Date.now() - ts > 24 * 3600000) return;
    const id = 'wb' + st.replace(/[^A-Za-z0-9]/g, '').slice(0, 40); if (id.length < 8 || billBusy.has(id)) return;
    const tell = (k, txt) => { log('🧾 ' + txt.replace(/\n/g, ' · ').slice(0, 200)); return isMob(gpMalik) ? gpPut(k + '-' + id, { to: gpMalik, nm: 'Malik', kind: 'webbill', txt }) : null; };
    if (!P) { if (/Online order/i.test(qt)) await tell('wbc', '✕ *Online order ka bill NAHI bana*\nIs order mein "🔢 Dukan ka code" wali line nahi mili (purana order ya line mit gayi) — yeh bill haath se banayein.'); return; }   // aam 'bill' lafz = chup
    billBusy.add(id);
    try {
      const nm = ((/^Naam:\s*(.+)$/m.exec(qt) || [])[1] || '').trim().slice(0, 40), mob = ((/^Mobile:\s*(.+)$/m.exec(qt) || [])[1] || '').trim().slice(0, 20) || await fromNum(m, s).catch(() => ''), home = /Ghar bhejein/i.test(qt);
      const who = `${nm || 'Gahak'}${mob ? ' · ' + mob : ''}`;
      const cs = await within(WEBCAT.get(), 20000, 'website ka maal'); let rows = []; try { rows = JSON.parse((cs.exists && (cs.data() || {}).j) || '[]'); } catch {}
      const R = billLines(P, rows);
      if (R.miss) { await tell('wbm', `✕ *Online order ka bill NAHI bana*\n👤 ${who}\n${R.miss.length} item ab website ke maal mein nahi (stock khatam / band): code ${R.miss.slice(0, 8).join(', ')}\nGahak se baat kar ke bill haath se banayein.`); return; }
      const now = new Date(), p2 = n => String(n).padStart(2, '0'), day = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`;
      const doc = { id, src: 'web', date: day, at: now.toISOString(), createdAt: Date.now(), mode: 'counter', branch: 1, godam: 1, gate: 0, copies: 1, lines: R.lines, total: P.tot || 0, cash: P.tot || 0,
        note: `Online order - ${who}${home ? ' (ghar bhejna)' : ''}`.slice(0, 110), role: 'staff', by: 'wa-web', byName: 'Online order', status: 'new' };
      const ref = SALES.doc(id);
      try { await ref.create(doc); }
      catch (e) { if (!/already exists/i.test(String((e && e.message) || e))) throw e;
        const o = (await ref.get()).data() || {};
        if (o.status === 'failed') await ref.update({ status: 'new', lines: R.lines, total: doc.total, cash: doc.cash, at: doc.at, date: day });   // pichhli dafa nahi bana tha = dobara koshish
        else { await tell('wbd', o.status === 'done' ? `ℹ️ Is online order ka bill pehle ban chuka hai — Bill # ${o.saleNo || '?'} (Rs ${rsN(o.total)}). Dobara nahi banaya.` : 'ℹ️ Is online order ka bill ban raha hai — thora intezar.'); return; } }
      log(`🧾 online order -> bill: ${who} · ${R.lines.length} item · website Rs ${rsN(P.tot)}`);
      const res = await new Promise(ok => { let un = null; const tm = setTimeout(() => { try { un && un(); } catch {} ok(null); }, 120000);
        un = ref.onSnapshot(sn => { const d = sn.exists ? sn.data() : null; if (d && (d.status === 'done' || d.status === 'failed')) { clearTimeout(tm); try { un(); } catch {} ok(d); } }, () => {}); });
      const k = Date.now().toString(36).slice(-5);
      if (!res) await tell('wbt' + k, `⚠️ *Online order ka bill abhi nahi bana* — PC ka sale wala hissa jawab nahi de raha.\n👤 ${who}\nOrder mehfooz hai: PC ka sale hissa chalte hi bill khud ban jayega (dobara "bill" likhne ki zaroorat nahi).`);
      else if (res.status === 'failed') await tell('wbf' + k, `✕ *Online order ka bill NAHI bana*\n👤 ${who}\nWajah: ${String(res.error || '?').slice(0, 200)}\nTheek kar ke usi order par dobara "bill" likhein.`);
      else await tell('wbk', `🧾 *Online order ka bill ban gaya* (un-posted)\nBill # ${res.saleNo || '?'} · Rs ${rsN(res.total)}\n👤 ${who}${home ? ' · 🛵 ghar bhejna' : ''}${P.tot && Math.abs(Number(res.total) - P.tot) > 1 ? `\n⚠️ Website par kul Rs ${rsN(P.tot)} tha — POS ke rate se Rs ${rsN(res.total)}` : ''}`);
    } catch (e) { await tell('wbe' + Date.now().toString(36).slice(-5), '✕ *Online order ka bill NAHI bana* — ' + String((e && e.message) || e).slice(0, 200)); }
    finally { billBusy.delete(id); }
  }
  // ---------- 👤 v1.20: Business phone se KHUD likha reply mein gahak ka number ----------
  //   Malik aksar isi Business phone se jawab deta hai ("is paigham par reply mein number likhein" usi phone par dikhta hai). Pehle sirf doosre number (malik / Mubeen) ka reply chalta tha.
  //   Hifazat: sirf fromMe · sirf REPLY · 60 harf tak · mobile number zaroor · group / status nahi · bot ke apne paigham nahi (Baileys id '3EB0…' ya ownSent) · ek paigham ek dafa.
  const ownSent = new Set(), ownSeen = new Set();
  async function ownNum(m, s) {
    const id = String((m.key && m.key.id) || ''); if (!id || /^3EB0/i.test(id) || ownSent.has(id) || ownSeen.has(id)) return;
    if (/@g\.us$|@broadcast$|@newsletter$/.test(String(m.key.remoteJid || ''))) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 60) return;
    if (!x.contextInfo || !x.contextInfo.stanzaId) return;
    const dg = tx.replace(/[\s\-().]/g, '');
    if (!/(?:\+?92|0092|0)?3\d{9}(?!\d)/.test(dg) && !/(?:\+|00)[1-9]\d{9,12}(?!\d)/.test(dg)) return;   // number nahi = hamara kaam nahi
    if (!isMob(gpMalik)) return;
    ownSeen.add(id); if (ownSeen.size > 300) ownSeen.delete(ownSeen.values().next().value);
    log('👤 Business phone se reply mein number — wa-parchi ko (malik ke naam se)');
    await inboxPut(m, c, null, tx, gpMalik, s);
  }
  // ---------- 🖨 v1.48: Business phone par GAHAK KI CHAT mein us ki parchi (tasveer) par APNA reply "print" / "print auto" ----------
  //   (malik 2 Dec: "Business number ka reply ma agr likhain print auto to bi print ho or customer KO SMS bi jaiya — same mera number wala system")
  //   → waIn (wohi tasveer + caption "<reply> <gahak ka number>", malik ke naam se) → wa-parchi bizMsg / bizDo: A4 + (auto ho to) Print auto list —
  //   Mubeen ko parchi (nw-), gahak ko "parchi mil gayi" (rc-), malik ko jawab. Gahak ka number = USI CHAT ka (likhna nahi).
  //   Hifazat: sirf fromMe · sirf REPLY · reply "print" se shuru (60 harf) · sirf tasveer par · 1:1 chat (group / status nahi) · malik / Mubeen / jure number ki chat nahi
  //   (wahan purane raaste) · hamari apni bheji tasveer (bill) nahi · ek parchi ek dafa · gahak ka koi paigham parha nahi jata — sirf woh tasveer jis par reply kiya.
  const OP_RE = /^\s*(?:[1-5]\s*x?\s*)?(?:auto\s*print|print\s*auto|printauto|autoprint|print|پرنٹ)(?![a-z])/i, OP_AUTO = /auto\s*print|print\s*auto|printauto|autoprint/i, opSeen = new Map(), opMid = new Set();
  const opKeep = (S, v) => { if (S.size > 300) S.delete(S.keys().next().value); return v; };
  async function ownPrint(m, s) {   // true = yeh hamara kaam tha (ownNum nahi chalega)
    const id = String((m.key && m.key.id) || ''); if (!id || /^3EB0/i.test(id) || ownSent.has(id)) return false;
    const jid = String(m.key.remoteJid || ''); if (!jid || /@g\.us$|@broadcast$|@newsletter$/.test(jid)) return false;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 60 || !OP_RE.test(tx)) return false;
    const ctx = x.contextInfo, qid = String((ctx && ctx.stanzaId) || ''); if (!qid || !ctx.quotedMessage) return false;
    let qm = ctx.quotedMessage; qm = (qm.ephemeralMessage && qm.ephemeralMessage.message) || (qm.viewOnceMessage && qm.viewOnceMessage.message) || (qm.viewOnceMessageV2 && qm.viewOnceMessageV2.message) || qm;
    const qi = qm.imageMessage || (qm.documentMessage && /^image\//i.test(String(qm.documentMessage.mimetype || '')) ? qm.documentMessage : null);
    if (!qi && !qm.albumMessage) return false;   // tasveer par nahi = hamara kaam nahi
    if (opMid.has(id)) return true; opKeep(opMid, opMid.add(id));
    const t0 = m.messageTimestamp, ts = Number(t0 && typeof t0 === 'object' ? (t0.toNumber ? t0.toNumber() : t0.low) : t0) * 1000 || Date.now(); if (Date.now() - ts > 30 * 60000) return true;   // purana (history) = chup
    if (!isMob(gpMalik)) return false;
    const k = m.key, own = [s && s.user && s.user.id, s && s.user && s.user.lid].filter(Boolean).map(bareJ);
    let ph = '';
    for (const j of [k.remoteJidAlt, k.remoteJid]) if (!ph && j && /@s\.whatsapp\.net$/.test(j)) ph = normPh(j);
    if (!ph) { const lid = [k.remoteJid, k.remoteJidAlt].find(j => j && /@lid$/.test(j)); if (lid) { try { const pn = await s.signalRepository.lidMapping.getPNForLID(lid); if (pn) ph = normPh(pn); } catch {} } }
    if (ph && (ph === gpMalik || ph === WP.mk || ph === WP.mb || own.includes(bareJ(jidOf(ph))) || (KHW && KHW.who && KHW.who(ph)))) return false;   // apne log = purane raaste (ownNum / Mubeen wali parchi)
    const auto = OP_AUTO.test(tx), tag = qid.replace(/[^A-Za-z0-9]/g, '').slice(0, 40) || Date.now().toString(36);
    const tell = (k2, txt) => gpPut('opr-' + tag + '-' + k2, { to: gpMalik, nm: 'Malik', kind: 'rem', txt });
    if (!qi) { await tell('al', '✕ Poore album par reply nahi chalta — har tasveer par alag reply mein "print auto" likhein.'); return true; }
    const qp = bareJ(ctx.participant || ''); if ((qp && own.includes(qp)) || ownSent.has(qid)) { await tell('own', '✕ Yeh tasveer hamari apni bheji hui hai (bill) — gahak ki parchi par reply karein.'); return true; }
    if (!okPh(ph)) { await tell('np', '✕ Is chat ka number nahi mila — parchi apne number par forward kar ke caption mein "Print auto 03xx-xxxxxxx" likhein.'); return true; }
    let done = opSeen.has(qid);
    if (!done && auto) { try { done = (await Q.doc('nw-' + qid).get()).exists; } catch {} }
    if (done) { await tell('dup', `ℹ️ Yeh parchi pehle se ${auto ? 'Print auto list mein' : 'chhap chuki'} hai — gahak ${phPretty(ph)}.`); return true; }
    opKeep(opSeen, opSeen.set(qid, Date.now()));
    try {
      if (Number(qi.fileLength) > 12 * 1024 * 1024) throw Error('tasveer 12 MB se bari');
      const fake = { key: { remoteJid: jid, id: qid, fromMe: false, participant: ctx.participant || undefined }, message: qm };
      const buf = await within(B.downloadMediaMessage(fake, 'buffer', {}, { logger, reuploadRequest: s && s.updateMediaMessage }), 60000, 'parchi ki tasveer download'), P = 800000, n = Math.ceil(buf.length / P);
      const did = 'op' + tag;
      for (let i = 0; i < n; i++) await IN.doc(did + '_p' + i).set({ b: buf.subarray(i * P, (i + 1) * P) });
      const cap = (tx + ' ' + (isMob(ph) ? ph : '+' + ph)).slice(0, 300);
      await IN.doc(did).create({ st: 'new', at: ts, from: gpMalik, rid: qid, nm: '', tx: cap, q: '', fw: false, im: 1, n, mt: String(qi.mimetype || 'image/jpeg'), sz: buf.length, op: 1 });
      log(`🖨 Business phone: gahak ${phPretty(ph)} ki parchi par reply "${tx.slice(0, 20)}" — ${auto ? 'A4 + Print auto' : 'sirf A4'} (wa-parchi ko)`);
    } catch (e) {
      opSeen.delete(qid);
      if (/already exists/i.test(String((e && e.message) || e))) { await tell('dup', `ℹ️ Yeh parchi pehle se bheji ja chuki hai — gahak ${phPretty(ph)}.`); return true; }
      log('✕ Business phone reply print: ' + ((e && e.message) || e));
      await tell('e' + Date.now().toString(36).slice(-4), '✕ Parchi ki tasveer WhatsApp se nahi mili (' + String((e && e.message) || e).slice(0, 60) + ') — gahak se dobara mangwa kar us par reply karein.');
    }
    return true;
  }
  // v1.22: 🚶 larkon ki bahar jane ki request (hz-wa.js). true = yeh paigham usi ka tha
  let HZ = null; try { HZ = require('./hz-wa.js')({ biz, log, dir: DIR, norm: normPh, who: p => (KHW && KHW.who ? KHW.who(p) || '' : ''), put: (id, x) => qPut(id, x) }); } catch (e) { log('⚠️ hz-wa.js nahi chala: ' + e.message); }
  // v1.72: 🏷 BARCODE LABEL — larke / malik / Mubeen barcode ki tasveer bhejein -> Urdu mein 'kitne label?' -> number -> label printer. Kaun = hazri ke code wale larke.
  let LW = null; const lwNames = async () => { try { const g = await HZ._.codesGet(); lwC = g || lwC; } catch {} }; let lwC = { m: {}, nm: {}, x: {} };
  try {
    LW = require('./label-wa.js')({ biz, log, dir: DIR, UR: (() => { try { return require('./urdu-names.js'); } catch { return null; } })(), B, logger, within, num: (m, s) => fromNum(m, s), sock: () => (L.st === 'open' ? sock : null), sent: id => ownSent.add(id), mk: () => WP, tnOf: async q => (TNW && TNW.find ? TNW.find(q) : null),
      staff: p => { const c = lwC.m && lwC.m[p]; return c && !(lwC.x && lwC.x[p]) ? { c, n: String((lwC.nm && lwC.nm[p]) || '') } : null; },
      busyKh: async (p, at) => { if (!(KHW && KHW.who && KHW.who(p))) return false; try { const sn = await BA.doc('khPend').get(), d = (sn.exists && (sn.data() || {})[p]) || null; return !!(d && Number(d.at) > Number(at || 0) && Date.now() - Number(d.at) <= 10 * 60000); } catch { return false; } } });
    lwNames(); setInterval(lwNames, 60000); log('🏷 label-wa v' + LW.ver + ' chalu (barcode tasveer -> label)');
  } catch (e) { LW = null; log('⚠️ label-wa.js nahi chala: ' + e.message); }
  const hzSeen = new Set(), HZ_NEW = /^\s*(\d{1,3}|\d{1,3}\s*[-–_.\/ ]\s*\d{3}|codes?\s*(?:bhejo|bhej\s*do|send)|codes?|code\s*list|larko+n?\s*ke\s*code|ha[zj]i?r[iy]\s+(?:(?:\d{1,3}[\s,]+)*\d{1,3}|(?:nahi|nai|no|wapas|hatao)\s+\d{1,3}|list|codes?)|(?:bata(?:ya|ia|ea)|told|btaya)\s+(?:\d{1,3}[\s,]+)*\d{1,3}|ro+t[iy](?:\s*(?:\d{1,3}|band|khatam|khtm|cancel|stop|off))?(?:\s*(?:min(?:ute)?s?|m))?)\s*$/i, HZ_ANS = /^\s*(1|2|ha+n|han|ok|yes|ji|nahi|nai|no|\d{1,3}(?:[\s,]+\d{1,3})*)\s*$/i;   // v1.39: 🍽 roti 30 · roti ki list par codes
  async function hzIn(m, c, tx, s, fromMe) {
    if (!HZ) return false;
    const jid = String((m.key && m.key.remoteJid) || ''); if (!jid || /@g\.us$|@broadcast$|@newsletter$/.test(jid)) return false;
    const kc = c.extendedTextMessage && c.extendedTextMessage.contextInfo, quoted = String((kc && kc.stanzaId) || '');
    if (quoted ? !HZ_ANS.test(tx) : (fromMe || !HZ_NEW.test(tx))) return false;
    const from = fromMe ? '' : await fromNum(m, s);
    if (!fromMe && !quoted && from && CU[from] && Date.now() - Number(CU[from].at) < 24 * 3600000 && !(KHW && KHW.who && KHW.who(from))) return false;   // jis gahak ko 24 ghante mein bill gaya us ka akela number = larke ka code nahi
    let khBusy = false;
    if (!fromMe && !quoted && from && KHW && KHW.who && KHW.who(from)) { try { const sn = await BA.doc('khPend').get(), d = (sn.exists && (sn.data() || {})[from]) || null; khBusy = !!(d && Date.now() - Number(d.at) <= 10 * 60000); } catch {} }
    const send = async (j, t) => { const r = await s.sendMessage(j, { text: String(t) }), id = r && r.key && r.key.id; if (id) ownSent.add(id); };
    return HZ.handle({ text: tx, jid, from, quoted, wid: String(m.key.id || ''), fromMe: !!fromMe, khBusy, reply: t => send(jid, t), sendJid: send });
  }
  // v1.24: 🖨 report par reply "print" -> thermal (sirf malik · sirf 'rp-' report paigham). true = yeh report ka print tha.
  const RP_RE = /^\s*print\s*$/i, rpSeen = new Set();
  async function repPrint(m, c, tx, s, fromMe) {
    if (!RP_RE.test(tx)) return false;
    const jid = String((m.key && m.key.remoteJid) || ''); if (!jid || /@g\.us$|@broadcast$|@newsletter$/.test(jid)) return false;
    const kc = c.extendedTextMessage && c.extendedTextMessage.contextInfo, st = String((kc && kc.stanzaId) || ''); if (!st) return false;
    const from = fromMe ? gpMalik : await fromNum(m, s); if (!from || from !== gpMalik) return false;
    let id = '', job = null; try { const q = await Q.where('wid', '==', st).limit(1).get(); if (!q.empty) { id = q.docs[0].id; job = q.docs[0].data() || {}; } } catch (e) { log('⚠️ report print: ' + e.message); }
    if (!job || !/^rp-/.test(id) || /^rp-err-/.test(id) || !String(job.pt || job.txt || '').trim()) return false;   // v1.44: pt = thermal ki poori likhai (ginti PDF ka caption chhota hota hai)
    const mid = String(m.key.id || Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 40); if (rpSeen.has(mid)) return true; rpSeen.add(mid); if (rpSeen.size > 200) rpSeen.delete(rpSeen.values().next().value);
    const txt = String(job.pt || job.txt), ttl = /^rp-mk/.test(id) ? 'Mandi ki khabar' : (txt.split('\n').find(x => x.trim()) || 'Report').replace(/[*_~`]/g, '').replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Report';
    try {
      await biz.collection('khataPrints').doc('wr-' + mid).create({ status: 'new', at: Date.now(), name: ttl, byName: 'Malik (WhatsApp)', wa: gpMalik, j: JSON.stringify({ k: 'txt', t: ttl, x: txt.slice(0, 6000) }) });
      log('🖨 report print ka hukum: ' + ttl);
    } catch (e) { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) { log('⚠️ report print: ' + e.message); await gpPut('rpx-' + mid, { to: gpMalik, nm: 'Malik', kind: 'rem', txt: '✕ Report print ka hukum nahi gaya: ' + String(e.message || e).slice(0, 80) }); } }
    return true;
  }
  // v1.57 (14 Dec, malik: 'purchase bill ke reply mein Ok = post + check list se hat jaye'): 🛒 pur-ok.js — malik ki purchase tasveer (rp-pm-…) par SIRF malik ka 'Ok'
  //   -> postJobs (transfer-sync ka WAHI post raasta) -> post ho jaye tab billChecks (✔). Lamba kaam peeche — onMsgs nahi rukta. AI nahi.
  // v1.67: 🛢 tel ka rate — SIRF malik ka 'rate' (likha / tasveer ke saath). Tasveer parhna wa-parchi (AI); likha hukum yahin foran.
  let OILM = null, OIL = null, oilPicAt = 0, oilHotAt = 0; try { OILM = require('./oil-rate.js'); OIL = OILM.make({ DIR, biz, log }); OIL.auto(); } catch (e) { OIL = null; log('⚠️ oil-rate.js nahi chala: ' + e.message); }
  async function oilMsg(m, c, tx, s) {
    if (!OIL || !OILM.RATE_RE.test(tx)) return false; const from = await fromNum(m, s); if (!from || from !== WP.mk) return false;
    const x = OILM.parseTxt(tx), q = c.extendedTextMessage && c.extendedTextMessage.contextInfo && c.extendedTextMessage.contextInfo.quotedMessage, now = Date.now(), wid = String(m.key.id || '').replace(/[^A-Za-z0-9]/g, '').slice(-24);
    if (!x && ((q && (q.imageMessage || q.ephemeralMessage || q.viewOnceMessage)) || now - oilPicAt < 10 * 60000)) { oilPicAt = 0; await inboxPut(m, c, null, tx, from, s); return true; }
    if (!x) oilHotAt = now;
    (async () => { let t; try { t = x ? (await OIL.save(x, 'likha')).txt : await OIL.answer(); } catch (e) { log('⚠️ tel rate: ' + e.message); t = '✕ Tel ka rate abhi nahi nikla: ' + String(e.message || e).slice(0, 80); } await qPut('rp-or-' + wid, { to: from, nm: 'Malik', kind: 'rem', txt: t }); })();
    return true;
  }
  let PUOK = null; try { PUOK = require('./pur-ok.js')({ biz, Q, log, FieldValue, malik: () => gpMalik, gpPut }); } catch (e) { log('⚠️ pur-ok.js nahi chala: ' + e.message); }
  async function puOwn(m, s) {   // malik Business phone se hi purchase tasveer par reply 'Ok' likhe
    const id = String((m.key && m.key.id) || ''); if (!PUOK || !id || /^3EB0/i.test(id) || ownSent.has(id)) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 12 || !PUOK.OK_RE.test(tx)) return;
    await PUOK.handle(m, c, tx, true, fromNum, s);
  }
  // v1.30: 📦 Loading ginti — bina note alarm (waOut 'gi-…') par malik ka reply → gintiEv.rep (baqi kaam ginti-cam.js). true = yeh ginti ka jawab tha.
  const giSeen = new Set();
  async function giReply(m, c, tx, s, fromMe) {
    if (!tx || tx.length > 60) return false;
    const kc = c.extendedTextMessage && c.extendedTextMessage.contextInfo, st = String((kc && kc.stanzaId) || ''); if (!st) return false;
    const from = fromMe ? gpMalik : await fromNum(m, s); if (!from || from !== gpMalik) return false;
    let id = '', job = null; try { const q = await Q.where('wid', '==', st).limit(1).get(); if (!q.empty) { id = q.docs[0].id; job = q.docs[0].data() || {}; } } catch (e) { log('⚠️ ginti jawab: ' + e.message); }
    if (!job || !/^gi-/.test(id) || !job.ev) return false;
    const mid = String(m.key.id || Date.now()); if (giSeen.has(mid)) return true; giSeen.add(mid); if (giSeen.size > 200) giSeen.delete(giSeen.values().next().value);
    try { await biz.collection('gintiEv').doc(String(job.ev)).set({ rep: { tx: tx.slice(0, 60), at: Date.now(), by: fromMe ? 'biz' : 'wa' } }, { merge: true }); log('📦 ginti jawab: ' + tx.slice(0, 30)); } catch (e) { log('⚠️ ginti jawab: ' + e.message); }
    return true;
  }
  async function giOwn(m, s) {   // malik Business phone se hi alarm par reply likhe
    const id = String((m.key && m.key.id) || ''); if (!id || /^3EB0/i.test(id) || ownSent.has(id)) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 60) return;
    await giReply(m, c, tx, s, true);
  }
  async function repOwn(m, s) {   // malik Business phone se hi report par reply "print" likhe
    const id = String((m.key && m.key.id) || ''); if (!id || /^3EB0/i.test(id) || ownSent.has(id)) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !RP_RE.test(tx)) return;
    await repPrint(m, c, tx, s, true);
  }
  async function hzOwn(m, s) {   // malik Business phone se hi request wale paigham par reply 1 / 2 likhe
    const id = String((m.key && m.key.id) || ''); if (!HZ || !id || /^3EB0/i.test(id) || ownSent.has(id) || hzSeen.has(id)) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 160 || !HZ_ANS.test(tx)) return;
    hzSeen.add(id); if (hzSeen.size > 300) hzSeen.delete(hzSeen.values().next().value);
    await hzIn(m, c, tx, s, true);
  }
  // v1.81: 🧾 group mein note ki tasveer par '+p' (ya ek parchi ke jawab par 'dobara'). Baqi group ki koi baat nahi parhi jati
  async function lwGrp(m, c, tx, s, me) {
    const K = LW && LW.ek; if (!K || !tx || tx.length > 20) return false; const p = K.pull(tx, true), ag = !p && /^(?:do?bara|دوبارہ)/i.test(tx); if ((!p || p.plus || p.rest) && !ag) return false;
    const from = me ? '' : await grpFrom(m, s); if (from && LW.offP(from)) return false; const g = { from: from && LW.who(from) ? from : '', me, hamara: !!(TNW && TNW.grp && TNW.grp() === String(m.key.remoteJid)) };
    return ag ? K.grpAgain(m, c, tx, g) : K.grp(m, c, tx, s, g);
  }
  async function lwOwn(m, s) {   // v1.79: 🧾 malik Business phone se hi 'transfer note ghalat ban gaya' wale paigham par 1 / 2 likhe
    const id = String((m.key && m.key.id) || ''); if (!LW || !LW.own || !id || /^3EB0/i.test(id) || ownSent.has(id)) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || c; const et = String(c.conversation || (c.extendedTextMessage && c.extendedTextMessage.text) || '').trim();
    if (isGrpJ(m.key.remoteJid)) { await lwGrp(m, c, et, s, 1); return; } if (et && et.length <= 20 && LW.ek && await LW.ek.own(m, c, et, s)) return;
    const x = c.extendedTextMessage, tx = String((x && x.text) || '').trim(); if (!x || !tx || tx.length > 40 || !x.contextInfo || !x.contextInfo.stanzaId) return;
    await LW.own(m, c, tx);
  }
  // v1.80: rabta tootne ke dauran aaye paigham ('append') — SIRF barcode label wala kaam (10 min tak ka), baqi pehle jaisa chhore jate hain
  async function lwLate(m, s) {
    if (!LW || !m || !m.key || m.key.fromMe || !m.message || isGrpJ(m.key.remoteJid) || Date.now() - LW.tsOf(m) > LW.late) return;
    let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || (c.viewOnceMessage && c.viewOnceMessage.message) || c; if (c.albumMessage) { LW.album(m, c); return; }
    const tx = String(c.conversation || (c.extendedTextMessage && c.extendedTextMessage.text) || '').trim(); if (tx) { if (tx.length <= 120) await LW.answer(m, c, tx, s); return; }
    const nc = B.normalizeMessageContent ? B.normalizeMessageContent(m.message) || c : c, img = nc.imageMessage || (nc.documentMessage && /^image\//i.test(String(nc.documentMessage.mimetype || '')) ? nc.documentMessage : null); if (!img) return;
    const n = await fromNum(m, s); if (!n || !LW.who(n)) return; const cap = String(img.caption || '').trim(), er = e => log('⚠️ barcode (der se): ' + e.message);
    if (KHW && KHW.who && KHW.who(n) && !(cap && LW.isCap(cap))) { if (!cap || LW.isNum(cap)) LW.peek(m, nc, img, n, s).then(g => { if (g && !g.ours && g.later) g.later(); }).catch(er); return; }
    LW.take(m, nc, img, n, s).catch(er);
  }
  async function onMsgs(ms, s, typ) {
    for (const m of ms || []) {
      try {
        if (m && m.key && m.key.fromMe && m.message) { billTry(m, s).catch(e => log('⚠️ bill: ' + ((e && e.message) || e))); ownPrint(m, s).then(t => t ? null : ownNum(m, s)).catch(e => log('⚠️ apna reply: ' + ((e && e.message) || e))); giOwn(m, s).catch(e => log('⚠️ ginti jawab: ' + ((e && e.message) || e))); hzOwn(m, s).catch(e => log('⚠️ hazri jawab: ' + ((e && e.message) || e))); repOwn(m, s).catch(e => log('⚠️ report print: ' + ((e && e.message) || e))); puOwn(m, s).catch(e => log('⚠️ purchase Ok: ' + ((e && e.message) || e))); lwOwn(m, s).catch(e => log('⚠️ label note jawab: ' + ((e && e.message) || e))); continue; }   // v1.19: 🧾 apna reply "bill" · v1.20: 👤 apna reply mein number (intezar nahi — baqi paigham na rukein)
        if (typ && typ !== 'notify') { await lwLate(m, s); continue; }
        if (!m || !m.key || m.key.fromMe || !m.message) continue;
        let c = m.message; c = (c.ephemeralMessage && c.ephemeralMessage.message) || (c.viewOnceMessage && c.viewOnceMessage.message) || c;
        const ktx = String(c.conversation || (c.extendedTextMessage && c.extendedTextMessage.text) || '').trim();
        if (LW && c.albumMessage && !isGrpJ(m.key.remoteJid)) { LW.album(m, c); continue; }   // v1.72: kai tasveerein ek saath — ginti
        if (isGrpJ(m.key.remoteJid)) {   // v1.47: 👥 group — SIRF gate pass / transfer note paigham par reply 1 / 2; baqi group ki koi baat nahi (na parhna, na log)
          if (ktx && ktx.length <= 20 && await lwGrp(m, c, ktx, s, 0)) continue;   // v1.81: 🧾 +p
          if (ktx && ktx.length <= 3 && /^\s*[12]\s*$/.test(gpNorm(ktx)) && !(await gpReply(m, c, ktx, s)) && TNW) await TNW.reply(m, c, gpNorm(ktx), s, { fromNum, grpFrom, grpName });
          continue;
        }
        if (ktx && ktx.length <= 3 && await gpReply(m, c, ktx, s)) continue;
        if (ktx && ktx.length <= 3 && TNW && await TNW.reply(m, c, ktx, s, { fromNum, grpFrom, grpName })) continue;   // v1.46: 📦 transfer note ka jawab (1 / 2)   // v1.18: 🚪 gate pass ka jawab (1 / 2) — sirf gate numbers, sirf gate paigham par reply
        if (LW && ktx && ktx.length <= 120 && await LW.answer(m, c, ktx, s)) continue;   // v1.72: 🏷 'kitne label?' ka jawab — hazri ke code se PEHLE (sirf jab us number ka sawal khula ho)
        if (ktx && ktx.length <= 120 && await oilMsg(m, c, ktx, s)) continue;   // v1.67: 🛢 rate
        if (PUOK && ktx && ktx.length <= 12 && PUOK.OK_RE.test(ktx) && await PUOK.handle(m, c, ktx, false, fromNum, s)) continue;   // v1.57: 🛒 purchase tasveer par malik ka Ok = post + check
        if (ktx && ktx.length <= 8 && await repPrint(m, c, ktx, s, false)) continue;   // v1.24: 🖨 report par reply print -> thermal (sirf malik)
        if (ktx && ktx.length <= 60 && await giReply(m, c, ktx, s, false)) continue;   // v1.30: 📦 Loading ginti alarm ka jawab (sirf malik)
        if (ktx && (ktx.length <= 30 || (ktx.length <= 160 && /^\s*(?:ha[zj]i?r[iy]\s|\d{1,3}(?:[\s,]+\d{1,3})*\s*$)/i.test(ktx))) && await hzIn(m, c, ktx, s, false)) continue;
        // v1.23: 📝 kh-wa ne is number se TAFSEEL maangi ho (khPend stg 'f') to us ka agla likha paigham kh-wa ko — sirf ijazat wale number, baqi sab pehle jaisa
        if (KHW && KHW.waits && ktx && ktx.length <= 300 && !KHW.looks(ktx)) { const kn0 = await fromNum(m, s);
          if (kn0 && KHW.who(kn0) && await KHW.waits(kn0, ktx)) { const kt0 = Number(m.messageTimestamp && typeof m.messageTimestamp === 'object' ? (m.messageTimestamp.toNumber ? m.messageTimestamp.toNumber() : m.messageTimestamp.low) : m.messageTimestamp) * 1000 || 0;
            if (await KHW.apply({ text: ktx, from: kn0, wid: m.key.id || '', ts: kt0, quoted: '', quiet: true, biz: true })) continue; } }
        if (KHW && ktx && ktx.length <= 300 && !/^\s*a\.?i\.?\s*$/i.test(ktx) && KHW.looks(ktx)) { const kn = await fromNum(m, s), kc = c.extendedTextMessage && c.extendedTextMessage.contextInfo, kt = Number(m.messageTimestamp && typeof m.messageTimestamp === 'object' ? (m.messageTimestamp.toNumber ? m.messageTimestamp.toNumber() : m.messageTimestamp.low) : m.messageTimestamp) * 1000 || 0;
          if (kn) await KHW.apply({ text: ktx, from: kn, wid: m.key.id || '', ts: kt, quoted: String((kc && kc.stanzaId) || ''), quiet: false }); continue; }
        if (KHW && KHW.looksName && ktx && !/^\s*a\.?i\.?\s*$/i.test(ktx) && KHW.looksName(ktx)) { const kn3 = await fromNum(m, s), kt3 = Number(m.messageTimestamp && typeof m.messageTimestamp === 'object' ? (m.messageTimestamp.toNumber ? m.messageTimestamp.toNumber() : m.messageTimestamp.low) : m.messageTimestamp) * 1000 || 0;
          if (kn3 && KHW.who(kn3) && await KHW.apply({ text: ktx, from: kn3, wid: m.key.id || '', ts: kt3, quoted: '', quiet: true, biz: true })) continue; }
        const kpdf = pdfOf(c);   // v1.56: 📄 PDF + caption 'Print' (sirf ijazat wale number; faisla wa-parchi pdfDo: malik / Mubeen)
        if (kpdf && KHW && KHW.who && PDF_PR.test(String(kpdf.caption || ''))) { const kn4 = await fromNum(m, s); if (kn4 && KHW.who(kn4)) { await inboxPut(m, c, kpdf, '', kn4, s, 'application/pdf'); continue; } }
        const kimg = c.imageMessage || (c.documentMessage && /^image\//i.test(String(c.documentMessage.mimetype || '')) ? c.documentMessage : null);
        if (KHW && KHW.who && (kimg || (ktx && ktx.length <= 60))) { const kn2 = await fromNum(m, s); if (kn2 && KHW.who(kn2)) { if (kimg && kn2 === WP.mk && !String(kimg.caption || '').trim()) { if (Date.now() - oilHotAt < 2 * 60000) { oilHotAt = 0; kimg.caption = 'rate'; } else oilPicAt = Date.now(); }
          const lcap = kimg ? String(kimg.caption || '').trim() : '';
          if (LW && kimg && LW.who(kn2) && (!lcap || LW.isCap(lcap) || LW.isNum(lcap))) {   // v1.72: 🏷 barcode? — bina caption: PC foran dekhta hai, POS ka barcode mile tabhi label; warna WAHI inbox (parchi / bill)
            if (lcap && !LW.isNum(lcap)) { LW.take(m, c, kimg, kn2, s).catch(e => log('⚠️ barcode: ' + e.message)); continue; }
            LW.peek(m, c, kimg, kn2, s).then(async g => { if (g && g.ours) return; await inboxPut(m, c, kimg, ktx, kn2, s, undefined, g && g.buf); if (g && g.later) g.later(); }).catch(e => log('⚠️ inbox: ' + e.message)); continue;
          }
          await inboxPut(m, c, kimg, ktx, kn2, s); continue; } }
        if (LW) { const nc = B.normalizeMessageContent ? B.normalizeMessageContent(m.message) || c : c, limg = kimg || nc.imageMessage || null; if (limg) { const kn5 = await fromNum(m, s); if (kn5 && LW.who(kn5)) { LW.take(m, nc, limg, kn5, s).catch(e => log('⚠️ barcode: ' + e.message)); continue; } } }   // v1.72: 🏷 larke ki barcode tasveer
        const lo = c.locationMessage || c.liveLocationMessage; if (!lo) continue;   // SIRF location — baqi har paigham chhoro
        const lat = Number(lo.degreesLatitude), lng = Number(lo.degreesLongitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || (!lat && !lng)) continue;
        const num = await fromNum(m, s), cu = num ? CU[num] : null;
        if (!cu || Date.now() - Number(cu.at) > 24 * 3600000) { log(`📍 location aayi — ${num ? phPretty(num) : 'anjaan number'} ko 24 ghante mein bill nahi gaya, chhor di`); continue; }
        if (!dcfg.on) { log('📍 delivery BAND (setting) — location chhor di'); continue; }
        await dlvNew(num, cu, lat, lng, String(lo.name || lo.address || '').slice(0, 120), !!c.liveLocationMessage);
      } catch (e) { log('⚠️ location: ' + e.message); }
    }
  }
  async function roadKm(a, b) {   // OSRM (OpenStreetMap, muft) — na mile = seedhi lakeer × 1.3 (andaza)
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 12000);
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false`, { signal: ac.signal, headers: { 'User-Agent': 'NoorTraders-BlueKhata/1.0' } }).finally(() => clearTimeout(tm));
      const j = await r.json(), mt = Number(j && j.routes && j.routes[0] && j.routes[0].distance);
      if (r.ok && mt > 0) return { km: Math.round(mt / 100) / 10, how: 'road' };
    } catch (e) { log('🗺 raasta nahi mila (andaza lagaya): ' + e.message); }
    return { km: Math.round(hav(a, b) * 1.3 * 10) / 10, how: 'line' };
  }
  const qPut = (id, x) => Q.doc(id).create({ st: 'new', at: Date.now(), eid: id, ...x }).catch(e => { if (!/already exists/i.test(String(e.message))) log('⚠️ waOut ' + id + ': ' + e.message); });
  async function dlvNew(num, cu, lat, lng, place, live) {
    const id = 'dl-' + String(cu.eid || num).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60), ref = DQ.doc(id);
    const old = await ref.get(), od = old.exists ? old.data() : null;
    if (od && od.st !== 'new') { log(`📍 ${phPretty(num)}: delivery pehle hi ${od.st} — nayi location chhor di`); return; }
    if (od && Math.abs(Number(od.lat) - lat) < 0.0005 && Math.abs(Number(od.lng) - lng) < 0.0005) return;   // wohi jagah (live location baar baar)
    if (od && live && Date.now() - (Number(od.upd) || 0) < 10 * 60000) return;   // live location: 10 min mein ek dafa se zyada nahi
    const sh = dcfg.shop; let km = null, how = '', cl = null;
    if (sh) { const r = await roadKm(sh, { lat, lng }); km = r.km; how = r.how; cl = dlvCalc(dcfg, km); }
    const now = Date.now();
    await ref.set({ to: num, nm: cu.nm || '', bn: cu.bn || '', eid: cu.eid || '', lat, lng, place, live: live ? 1 : 0, km, how, rt: cl ? cl.rt : null, cost: cl ? cl.cost : null, chg: cl ? cl.chg : null, far: cl && cl.far ? 1 : 0,
      pet: dcfg.pet, kml: dcfg.kml, naf: dcfg.naf, st: 'new', at: od ? Number(od.at) || now : now, upd: now });
    log(`🚚 delivery darkhwast ${phPretty(num)} ${cu.nm || ''}: ${cl ? km + ' km (' + how + ') · aana-jana ' + cl.rt + ' · kharcha ' + cl.cost + ' → Rs ' + cl.chg : 'dukan ki jagah set nahi'}`);
    const map = `https://maps.google.com/?q=${lat},${lng}`;
    if (!od || !live) await qPut('dn-' + id + '-' + now, { to: WP.mk, nm: 'Malik', kind: 'dlv', txt: `🚚 *Delivery ki darkhwast*${od ? ' (nayi location)' : ''}\n${cu.nm ? cu.nm + ' · ' : ''}${phPretty(num)}${cu.bn ? ' · Bill #' + cu.bn : ''}\n`
      + (cl ? `Faasla ${km} km${how === 'line' ? ' (andaza)' : ''} · aana-jana ${cl.rt} km\nPetrol Rs ${cl.cost} → *Charges Rs ${cl.chg}*${cl.far ? '\n⚠ Zyada door' : ''}\n` : '⚠ Dukan ki jagah app mein set nahi — faasla nahi naapa\n') + `📍 ${map}\nApp ☰ 🚚 Delivery mein ✅ OK karein` });
    if (!od) await qPut('da-' + id, { to: num, nm: cu.nm || '', kind: 'dlva', txt: '*NOOR TRADERS*\n📍 Aap ki location mil gayi — delivery charges thori der mein batate hain 🙏' });
  }
  const dDone = new Set();
  async function dlvOk(snap) {
    const d = snap.data() || {}, id = snap.id; if (d.sent || dDone.has(id)) return; dDone.add(id);
    if (Date.now() - (Number(d.okAt) || 0) > 6 * 3600000) return;   // purana OK — dobara nahi
    const fin = Math.max(0, Math.round(Number(d.fin) || 0)), rs = 'Rs ' + fin.toLocaleString('en-US'), map = `https://maps.google.com/?q=${d.lat},${d.lng}`, boy = isMob(dcfg.boy) ? dcfg.boy : '';
    const jobs = [];
    if (okPh(d.to)) jobs.push(['dc-' + id, { to: d.to, nm: d.nm || '', kind: 'dlvc', txt: `*NOOR TRADERS* 🚚\nAap ki delivery${d.km != null ? ' (faasla ' + d.km + ' km)' : ''}\nDelivery charges: *${rs}*\nSaman jaldi aap tak pohanch jayega. Bohat shukria 🙏` }]);
    if (boy) {
      jobs.push(['db-' + id, { to: boy, nm: 'Delivery boy', kind: 'dlvb', loc: { lat: Number(d.lat), lng: Number(d.lng), name: `${d.nm || 'Gahak'} · ${rs}`, adr: `${phPretty(d.to)}${d.bn ? ' · Bill #' + d.bn : ''}` } }]);
      jobs.push(['dt-' + id, { to: boy, nm: 'Delivery boy', kind: 'dlvb', txt: `🚚 *Delivery*\n${d.nm ? d.nm + ' · ' : ''}${phPretty(d.to)}${d.bn ? '\nBill #' + d.bn : ''}\nCharges: ${rs} (gahak se lena)${d.km != null ? '\nFaasla ' + d.km + ' km' : ''}\n📍 ${map}` }]);
    }
    if (isMob(WP.mb)) jobs.push(['dm-' + id, { to: WP.mb, nm: 'Mubeen', kind: 'dlvm', txt: `🚚 Delivery OK: ${d.nm || phPretty(d.to)}${d.bn ? ' · Bill #' + d.bn : ''} · ${rs}${boy ? ' · location delivery boy ko chali gayi' : ''}` }]);
    const now = Date.now();
    for (let k = 0; k < jobs.length; k++) { const [jid, x] = jobs[k]; await Q.doc(jid).create({ st: 'new', at: now + k, eid: jid, ...x }).catch(e => { if (!/already exists/i.test(String(e.message))) log('⚠️ waOut ' + jid + ': ' + e.message); }); }
    await snap.ref.set({ sent: now, boyOk: boy ? 1 : 0 }, { merge: true });
    log(`🚚 delivery OK ${phPretty(d.to)} · ${rs} → gahak${boy ? ' + delivery boy' : ' (delivery boy ka number nahi)'}`);
  }
  DQ.where('st', '==', 'ok').onSnapshot(s => { s.docChanges().forEach(ch => { if (ch.type !== 'removed') dlvOk(ch.doc).catch(e => log('⚠️ delivery OK: ' + e.message)); }); }, e => log('⚠️ deliveryReq: ' + e.message));
  const sentM = new Map();   // v1.4: jobId → bheja hua WAMessage (rq wale reply ke liye)
  // v1.9 (12 Nov, malik: "jo numbers save hain un par list bhejni hai · mera aur Mubeen ka chip"): app blueAccess/khWaSend {id, at, txt, to:[{n,p}]} -> waOut kl-<id>-<number> (create = dohra kabhi nahi) -> nateeja blueAccess/khWaSent {id, r:{number:{st,why}}}
  BA.doc('khWaSend').onSnapshot(async s => {
    try {
      const d = (s.exists && s.data()) || {}, sid = String(d.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24), txt = String(d.txt || '').trim().slice(0, 3500);
      if (!sid || !txt || !Number(d.at) || Date.now() - Number(d.at) > 10 * 60000) return;
      const to = (Array.isArray(d.to) ? d.to : []).map(a => ({ n: String((a && a.n) || '').slice(0, 30), p: normPh(a && a.p) })).filter(a => isMob(a.p)).slice(0, 35);
      if (!to.length) return;
      const cur = await BA.doc('khWaSent').get(); if (cur.exists && String((cur.data() || {}).id) === sid) return;
      await BA.doc('khWaSent').set({ id: sid, at: Date.now(), r: {} });
      let n = 0; for (const a of to) { try { await Q.doc(`kl-${sid}-${a.p}`).create({ st: 'new', at: Date.now(), to: a.p, nm: a.n, kind: 'rem', eid: `kl-${sid}-${a.p}`, txt }); n++; } catch (e) { if (!/exists/i.test(e.message)) log('⚠️ kharcha list: ' + e.message); } }
      log(`🔢 kharcha list ${n} number ko`);
    } catch (e) { log('⚠️ khWaSend: ' + e.message); }
  }, e => log('⚠️ khWaSend: ' + e.message));
  // v1.61 (16 Dec, malik: '🔔 Yaad chip — party ko + mujhe SMS'): app blueAccess/yaadSend {id, at, to:[{n, p ('malik' = WP.mk), t}]} -> waOut yd-<id>-<i> (create = dohra kabhi nahi; gahak = gahak ki line WAHI — faasla + din ki hadd) -> haal blueAccess/yaadSent {id, r:{i:{st,why}}}
  BA.doc('yaadSend').onSnapshot(async s => {
    try {
      const d = (s.exists && s.data()) || {}, sid = String(d.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
      if (!sid || !Number(d.at) || Date.now() - Number(d.at) > 10 * 60000) return;
      const L = (Array.isArray(d.to) ? d.to : []).slice(0, 3).map(a => ({ n: String((a && a.n) || '').slice(0, 40), p: a && a.p === 'malik' ? WP.mk : normPh(a && a.p), t: String((a && a.t) || '').trim().slice(0, 1500) }));
      const cur = await BA.doc('yaadSent').get(); if (cur.exists && String((cur.data() || {}).id) === sid) return;
      await BA.doc('yaadSent').set({ id: sid, at: Date.now(), n: L.length, r: {} });
      let n = 0;
      for (let i = 0; i < L.length; i++) {
        const a = L[i];
        if (!okPh(a.p) || !a.t) { await BA.doc('yaadSent').update({ ['r.' + i]: { st: 'err', why: !a.t ? 'paigham khali' : 'mobile number ghalat', at: Date.now() } }).catch(() => {}); continue; }
        try { await Q.doc(`yd-${sid}-${i}`).create({ st: 'new', at: Date.now() + i, to: a.p, nm: a.n, kind: 'rem', eid: `yd-${sid}-${i}`, txt: a.t }); n++; } catch (e) { if (!/exists/i.test(e.message)) log('⚠️ yaad: ' + e.message); }
      }
      log(`🔔 yaad ${n} paigham (${L.map(a => a.n).join(', ')})`);
    } catch (e) { log('⚠️ yaadSend: ' + e.message); }
  }, e => log('⚠️ yaadSend: ' + e.message));
  Q.where('st', '==', 'new').onSnapshot(s => { for (const ch of s.docChanges()) { const id = ch.doc.id; if (ch.type === 'removed') pend.delete(id); else if (!gone.has(id)) { const x = ch.doc.data() || {}; if (!inF.has(id) || !pend.has(id)) pend.set(id, x); } } kick(); }, e => log('⚠️ waOut: ' + e.message));
  function kick() { for (const k of ['t', 'm']) if (!LN[k].busy) work(k).catch(e => { LN[k].busy = false; log(`⚠️ bhejna (${LN[k].nm}): ` + e.message); }); }
  async function work(k) {   // v1.35: k 't' = tez likhai · 'm' = baqi sab — dono alag chalti hain
    const ln = LN[k]; ln.busy = true; ln.at = Date.now();
    try {
      while (pend.size) {
        ln.at = Date.now();   // v1.3: har job par taza — lambi queue 'atki' na lage
        const now = Date.now(), day0 = dayOf(now); if (L.day !== day0) { L.day = day0; L.n = 0; }
        const free = [...pend.entries()].filter(([i, x]) => !inF.has(i) && !((nxAt.get(i) || 0) > now) && (k === 't' ? tLane(x) : !tLane(x) && !(vBg && x.vf) && !(x.vf && hsHold(i))));
        if (!free.length) break;
        let pick;
        if (k === 't') pick = free.sort((a, b) => (Number(a[1].at) || 0) - (Number(b[1].at) || 0))[0];
        else {
          const limHit = L.n >= cfg.lim, custReady = cfg.gap * 1000 - (now - lastSent) <= 0;   // v1.28: gahak ki line ruki ho (faasla / hadd) to group aage
          // v1.35: 📼 sab cameras ki 5-min video (kind bvs) sab se peeche — bill ki video / gahak pehle; apna (malik / Mubeen) tasveer wala sab se aage
          const rank = x => isFast(x) ? 5 : grpOf(x) ? (x.kind === 'bvs' ? 2 : 4) : custReady ? 3 : 1;
          const cand = free.filter(e => !limHit || isFast(e[1]) || grpOf(e[1]) || !!e[1].grp);
          if (!cand.length) { log(`⏸ aaj ki hadd ${cfg.lim} poori — baqi kal`); setLink({ err: `Aaj ki hadd ${cfg.lim} poori — baqi kal` }); break; }
          pick = cand.sort((a, b) => (rank(b[1]) - rank(a[1])) || ((Number(a[1].at) || 0) - (Number(b[1].at) || 0)))[0];
        }
        const [id, d] = pick; inF.add(id);
        let r;
        try { r = await sendOne(id, d, k, ln); } finally { inF.delete(id); }
        if (r === 'stop') break;
      }
    } finally { ln.busy = false; }
  }
  async function sendOne(id, d, k, ln) {   // 'stop' = number juda nahi (jur jaye to kick) · 'again' = gahak ka faasla — pehle koi aur
    const fast = isFast(d), grp = grpOf(d);
    const done = async (st, why, extra) => { pend.delete(id); nxAt.delete(id); goneSet(id); if (d.rid && /^bv-/.test(id)) { try { await biz.collection('billClipWa').doc(String(d.rid)).set({ s: { [String(d.nm || 'x').replace(/[^A-Za-z0-9]/g, '').slice(0, 20) || 'x']: st === 'sent' ? 'ok' : '✕ ' + String(why || st).slice(0, 80) }, sAt: Date.now() }, { merge: true });   /* set + merge = naqsha (map) mein jorna; '.' wala naam set mein seedha naam ban jata */ } catch (e) { log('⚠️ billClipWa: ' + e.message); } } if (id.startsWith('yd-')) { try { await BA.doc('yaadSent').update({ ['r.' + id.split('-')[2]]: { st, why: String(why || '').slice(0, 100), at: Date.now() } }); } catch (e) { log('⚠️ yaadSent: ' + e.message); } } if (id.startsWith('kl-')) { try { await BA.doc('khWaSent').update({ ['r.' + normPh(d.to)]: { st, why: String(why || '').slice(0, 100), at: Date.now() } }); } catch (e) { log('⚠️ khWaSent: ' + e.message); } } try { await Q.doc(id).set({ st, why: String(why || '').slice(0, 140), sentAt: Date.now(), ...(d.im ? { im: FieldValue.delete(), hadIm: 1 } : {}), ...(d.au ? { au: FieldValue.delete(), hadAu: 1 } : {}), ...(d.doc ? { doc: FieldValue.delete(), hadDoc: 1 } : {}), ...(extra || {}) }, { merge: true }); } catch (e) { log('⚠️ waOut ' + id + ': ' + e.message); } };
    const day = dayOf(Date.now()); if (L.day !== day) { L.day = day; L.n = 0; }
    const to = grp || normPh(d.to), nm = String(d.nm || '').slice(0, 40), txt = String(d.txt || '').trim();
    if (!cfg.on) { await done('skip', 'band hai (setting)'); return; }
    if (Number(d.at) && Date.now() - Number(d.at) > (d.vf && hsHeld.has(id) ? 48 : 6) * 3600000) { await done('skip', 'purana (' + (d.vf && hsHeld.has(id) ? 48 : 6) + ' ghante+)'); return; }   // v1.42: hotspot par ruki video 48 ghante
    if (d.grp && !grp) { await done('err', 'group ka jid ghalat'); return; }
    if ((!grp && !okPh(to)) || (!txt && !d.im && !d.au && !d.loc && !d.doc && !d.vf && !d.pf)) { await done('err', !grp && !okPh(to) ? 'mobile number ghalat' : 'paigham khali'); return; }
    if (!sock || L.st !== 'open') return 'stop';   // jur jaye to kick()
    if (fast) { const g2 = (d.kind === 'hz' || d.hq ? 300 : 600) - (Date.now() - lastFast); if (g2 > 0) await sleep(g2); }   // v1.50: hazri (apne larke / ijazat) 0.3 s
    else if (grp) { const g3 = 2500 - (Date.now() - lastGrp); if (g3 > 0) await sleep(g3); }   // v1.28: group ki apni line (bill-clip khud 20 s faasla rakhta)
    else { while (cfg.gap * 1000 - (Date.now() - lastSent) > 0) { await sleep(300); ln.at = Date.now(); if ([...pend.entries()].some(([i, x]) => i !== id && !inF.has(i) && !((nxAt.get(i) || 0) > Date.now()) && !tLane(x) && (isFast(x) || grpOf(x)))) return 'again'; } }
    if (!sock || L.st !== 'open') return 'stop';
    let vb = null, tk = null;
    try {
      const chk = grp ? [{ exists: true, jid: grp }] : fast && jidOk.has(to) ? [{ exists: true, jid: jidOk.get(to) }] : await within(sock.onWhatsApp(jidOf(to)), 15000, 'number check');
      const okNo = Array.isArray(chk) && chk[0] && chk[0].exists;
      if (!okNo) { await done('skip', 'yeh number WhatsApp par nahi'); await addLog({ at: Date.now(), to, nm, code: String(d.code || ''), st: 'skip', why: 'WhatsApp par nahi' }); return; }
      const jid = (chk[0] && chk[0].jid) || jidOf(to);
      const im = d.im && (Buffer.isBuffer(d.im) ? d.im : d.im.toUint8Array ? Buffer.from(d.im.toUint8Array()) : null);   // v1.0: bill ki tasveer (Bytes) ho to tasveer + caption
      const au = d.au && (Buffer.isBuffer(d.au) ? d.au : d.au.toUint8Array ? Buffer.from(d.au.toUint8Array()) : null);   // 🔊 awaz (mp3) — Urdu TTS
      let dc = d.doc && (Buffer.isBuffer(d.doc) ? d.doc : d.doc.toUint8Array ? Buffer.from(d.doc.toUint8Array()) : null);
      if (d.pf) { const pn = String(d.pf); if (!/^bp-[A-Za-z0-9_-]{4,60}\.pdf$/.test(pn)) { await done('err', 'PDF ka naam ghalat'); return; } try { dc = fs.readFileSync(path.join(DIR, 'wa-media', pn)); } catch { dc = null; } if (!dc || !dc.length) { await done('err', 'PDF file PC par nahi mili'); return; } }   // v1.52
      // v1.27: 🎥 bill ki video — sirf wa-media ki bv-*.mp4 (bill-clip v2.8)
      if (d.vf) { const vn = String(d.vf); if (!/^bv-[A-Za-z0-9_-]{4,60}\.mp4$/.test(vn)) { await done('err', 'video ka naam ghalat'); return; } try { vb = fs.readFileSync(path.join(DIR, 'wa-media', vn)); } catch { vb = null; } if (!vb || !vb.length) { await done('err', 'video file PC par nahi mili'); return; } }
      let quoted = null;
      if (d.rq) {   // v1.4: reply mein — pehle yaad se, warna asal doc ka wid
        quoted = sentM.get(String(d.rq)) || null;
        if (!quoted) { try { const ps0 = await within(Q.doc(String(d.rq)).get(), 10000, 'reply ka asal'); const pd = ps0.exists ? ps0.data() : null; if (pd && pd.st === 'sent' && pd.wid) quoted = { key: { remoteJid: jid, fromMe: true, id: String(pd.wid) }, message: { conversation: String(pd.txt || pd.qt || '').slice(0, 300) } }; } catch {} }
      }
      const lc = d.loc && Number.isFinite(Number(d.loc.lat)) && Number.isFinite(Number(d.loc.lng)) ? { location: { degreesLatitude: Number(d.loc.lat), degreesLongitude: Number(d.loc.lng), name: String(d.loc.name || '').slice(0, 80), address: String(d.loc.adr || '').slice(0, 120) } } : null;   // v1.5: delivery boy ko location
      // v1.35: video ka waqt us ke naap se (14 MB = ~8 min tak; pehle har video 3 min — dheeme internet par 14 MB kat kar dobara = dohri upload, poori line atki)
      const vt = vb ? Math.min(900000, 90000 + Math.ceil(vb.length / 1048576) * 30000) : d.pf && dc ? Math.min(600000, 60000 + Math.ceil(dc.length / 1048576) * 25000) : 60000, t0 = Date.now();
      tk = setInterval(() => { ln.at = Date.now(); }, 15000);   // lambi upload = line zinda (chowkidar ise 'atki' na samjhe; asal hadd 'vt')
      const p = sock.sendMessage(jid, lc || (vb ? { video: vb, caption: txt, mimetype: 'video/mp4' } : dc && dc.length ? { document: dc, mimetype: 'application/pdf', fileName: String(d.fn || 'Khata.pdf').slice(0, 60), caption: txt } : im && im.length ? { image: im, caption: txt, mimetype: 'image/jpeg' } : au && au.length ? { audio: au, mimetype: 'audio/mpeg', ptt: false } : { text: txt }), quoted ? { quoted } : {});
      if (vb) p.catch(() => {});
      let r;
      try { r = await within(p, vt, 'bhejna'); }
      catch (e) {
        if (vb && /nahi hua/.test(String(e.message || ''))) {   // video ka waqt khatam — upload peeche chal rahi ho sakti hai: DOBARA NAHI (dohri video), der se pohanche to 'sent'
          const bg = vBg = p.catch(() => {}).finally(() => { if (vBg === bg) { vBg = null; kick(); } }); setTimeout(() => { if (vBg === bg) { vBg = null; kick(); } }, 10 * 60000);
          p.then(rr => { vAdd(vb.length); log(`📤 (der se) ${grp ? '👥 ' + nm : phPretty(to)} 🎥 ${Math.round(vb.length / 1024)} KB · ${Math.round((Date.now() - t0) / 1000)} s`); setLink({ vl: { at: Date.now(), kb: Math.round(vb.length / 1024), s: Math.round((Date.now() - t0) / 1000), ok: 1, late: 1 } }); Q.doc(id).set({ st: 'sent', why: 'der se gayi', wid: String((rr && rr.key && rr.key.id) || ''), sentAt: Date.now() }, { merge: true }).catch(() => {}); if (d.rid && /^bv-/.test(id)) biz.collection('billClipWa').doc(String(d.rid)).set({ s: { [String(d.nm || 'x').replace(/[^A-Za-z0-9]/g, '').slice(0, 20) || 'x']: 'ok' }, sAt: Date.now() }, { merge: true }).catch(() => {}); }).catch(() => {});
          const why = `video ${Math.round(vt / 60000)} min mein upload nahi hui (internet dheema)`;
          log(`✕ ${grp ? '👥 ' + nm : phPretty(to)}: ${why}`); setLink({ vl: { at: Date.now(), kb: Math.round(vb.length / 1024), s: Math.round((Date.now() - t0) / 1000), ok: 0, why } });
          await done('err', why, { tries: (Number(d.tries) || 0) + 1 }); return;
        }
        throw e;
      }
      if (grp) { lastGrp = Date.now(); if (fast) lastFast = Date.now(); } else if (fast) { lastFast = Date.now(); jidOk.set(to, jid); } else lastSent = Date.now();
      if (!grp && !isSm(d) && !isHz(d) && d.kind !== 'tn') L.n++;   // v1.28: group gahak ki din ki hadd mein nahi
      if (r && r.key) { sentM.set(id, r); if (sentM.size > 200) sentM.delete(sentM.keys().next().value); if (r.key.id) { ownSent.add(String(r.key.id)); if (ownSent.size > 400) ownSent.delete(ownSent.values().next().value); } }
      if (r && r.key && r.key.id && d.kind === 'tn' && TNW) TNW.sent(String(r.key.id), d);   // v1.46
      if (r && r.key && r.key.id && d.kind === 'gate' && d.gp) { gpWid.set(String(r.key.id), { kind: 'gate', gp: String(d.gp), grp: grp || '' }); if (gpWid.size > 600) gpWid.delete(gpWid.keys().next().value); }   // v1.35: reply aate hi yaad se
      if (d.kind === 'bill') { CU[to] = { at: Date.now(), nm, bn: String(d.bn || ''), eid: id }; custSave(); }   // v1.5: is gahak ki location 24 ghante tak
      await done('sent', '', { wid: String((r && r.key && r.key.id) || '') });
      if (!grp) await addLog({ at: Date.now(), to, nm, code: String(d.code || ''), st: 'sent' });   // v1.28: group ki 300-400 videos gahak ki log na dhakein
      if (vb) vAdd(vb.length);   // v1.36: 📊 aaj kitni video / kitna MB (app ka 'PC ka bojh')
      const vq = [...pend.values()].filter(x => x && x.vf).length;
      setLink({ n: L.n, day, last: { at: Date.now(), to: grp ? '👥 ' + nm : phPretty(to), nm }, err: '', vq, ...(vb ? { vl: { at: Date.now(), kb: Math.round(vb.length / 1024), s: Math.round((Date.now() - t0) / 1000), ok: 1 } } : {}) });
      log(`📤 ${grp ? '👥 ' + nm : phPretty(to)} ${grp ? '' : nm} · ${String(d.code || d.kind || '')}${im ? ' 🖼' : au ? ' 🔊' : vb ? ' 🎥 ' + Math.round(vb.length / 1024) + ' KB ' + Math.round((Date.now() - t0) / 1000) + ' s' : ''}${k === 't' ? ' ⚡' : ''} (aaj ${L.n}/${cfg.lim})`);
    } catch (e) {
      const why = String(e.message || e).slice(0, 120); log(`✕ ${grp ? '👥 ' + nm : phPretty(to)}: ${why}`);
      const tries = (Number(d.tries) || 0) + 1;
      const gt = grp && (d.kind === 'gate' || d.kind === 'tn');   // v1.74: gate pass / transfer note — rabta toota ("1006" jaisi ghalti) to bhi dobara (27 Dec: #153484 group mein nahi gaya)
      if (gt && tries < 4 && !/not-authorized|forbidden|item-not-found|bad-request/i.test(why)) {
        pend.set(id, { ...d, tries }); nxAt.set(id, Date.now() + 8000 * tries); setTimeout(kick, 8000 * tries + 500);
        try { await Q.doc(id).set({ tries }, { merge: true }); } catch {}
      }
      else if (tries < 3 && /nahi hua|timed? ?out|closed|socket/i.test(why)) {   // 2 dafa dobara — v1.35: line nahi rukti (20 s baad wohi job, beech mein baqi chalte)
        pend.set(id, { ...d, tries }); nxAt.set(id, Date.now() + 20000); setTimeout(kick, 20500);
        try { await Q.doc(id).set({ tries }, { merge: true }); } catch {}
      }
      else { await done('err', why, { tries });
        if (gt && gpMalik) qPut('rp-gf-' + String(id).slice(0, 80), { to: gpMalik, nm: 'Malik', kind: 'rem', txt: `⚠️ ${d.kind === 'gate' ? 'Gate pass' : 'Transfer note'}${d.gp ? ' #' + String(d.gp).replace(/[^0-9A-Za-z-]/g, '').slice(0, 20) : ''} group "${nm}" mein NAHI gaya (${tries} koshish).\nWajah: ${why}` });   // v1.74
        if (!grp) await addLog({ at: Date.now(), to, nm, code: String(d.code || ''), st: 'err', why }); if (vb) setLink({ vl: { at: Date.now(), kb: Math.round(vb.length / 1024), s: 0, ok: 0, why } }); }
    } finally { if (tk) clearInterval(tk); }
  }

  setInterval(() => { if (Date.now() - lastW > 5 * 60000) setLink({}); }, 60000);   // app ko pata rahe PC zinda — v1.1: juda na ho tab bhi (warna app mein '54 min pehle' aur pata nahi chal raha / band)
  setInterval(kick, 30000);
  NM.onChange(v => { if (!v) { log('📶 dukan ka WiFi — ruki videos ab ja rahi hain'); kick(); } });   // v1.42
  let hzBusy = false; setInterval(() => { if (!HZ || hzBusy) return; hzBusy = true; HZ.tick().catch(e => log('⚠️ hazri tick: ' + ((e && e.message) || e))).finally(() => { hzBusy = false; }); }, 30000);
  // v1.3 (8 Nov — 10:57 ke baad kuch nahi gaya, heartbeat theek, app mein "juda"): (1) 📡 har 30 s Firestore se 'new' jobs khud bhi parho (onSnapshot chup ho jaye to bhi
  //   queue bhare) · (2) ⏱ bhejne wala 4 min se atka (busy) = dobara shuru (bat loop / doctor) — khamosh atakna kabhi nahi.
  setInterval(async () => {
    for (const k of ['t', 'm']) { const ln = LN[k]; if (ln.busy && Date.now() - ln.at > 4 * 60000) { log(`⚠️ ${ln.nm} 4 min se atki hui — dobara shuru`); setLink({ err: `${ln.nm} atki thi — dobara shuru` }); setTimeout(() => process.exit(2), 1500); return; } }   // v1.35: har line ka apna chowkidar (lambi video upload par ticker line ko zinda rakhta hai)
    try { const s = await within(Q.where('st', '==', 'new').limit(50).get(), 20000, 'queue parhna'); let add = 0; s.forEach(d => { if (!pend.has(d.id) && !gone.has(d.id)) { pend.set(d.id, d.data() || {}); add++; } }); if (add) { log(`📡 queue se ${add} naya job (poll)`); kick(); } }
    catch (e) { log('⚠️ queue poll: ' + e.message); }
  }, 30000);
  if (has()) await connect('shuru'); else setLink({ st: 'off', qr: '', err: '' });
}
// 5 Dec 2026: hz-card v1.4 (kaam ki tasveerein 10 tak) — main file chhui taake doctor dobara chalaye
// 5 Dec 2026: hz-card v1.5 (calendar se hazri · kaam duty ke baad nahi) — main file chhui
// hz-wa v1.5 (2026-12-06): bahar jane ke code (1-100) + manager + ijazat nama — module badla, yeh file sirf dobara chalne ke liye chhui
// 6 Dec 2026: hz-wa v1.6 + hz-card v1.6 (kai ijazat dene wale · app ke chips Codes bhejo / Scan link · bharose wala scanner) — yeh file sirf dobara shuru ke liye chhui.
// 6 Dec 2026 (v1.49, GHALTI): HZ_NEW mein '<code>-<wajah>' (23-100) aur 'codes bhejo' the hi nahi — paigham hz-wa tak pohanchta hi nahi tha (larke ko koi jawab nahi).
// 6 Dec 2026 (v1.50): malik 'bahar jane ka code sab se tez' — hazri wale paigham (kind hz / request hq) ka faasla 0.3 s; gahak ka faasla (cfg.gap) WAHI.
