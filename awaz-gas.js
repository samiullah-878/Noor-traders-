// awaz-gas.js — v2.0 (23 Dec: 8 Dec se ruki recordings dobara — 402 ki gini ghalti saaf) · v1.8 (6 Dec: Ghar ki baat-cheet bhi · tafseel 8-15 lines + Ahem / Faisle / Sahi / Behtar / Mashwara · aaj + kal ki Ghar 'khamosh' dobara) · v2.419.0 (v1.7: 3 recording ek saath · purani sirf Ghar · din ka khulasa theek + Ghar ka alag · ?day= · baqi ginti) · v2.414.0 (v1.6: khulasa list ho to bhi app mein · sheet ki baatein ek dafa app mein dobara) · v2.413.0 (v1.5: Gemini key mein '.' bhi (naya AQ. key) + key header mein) · v2.412.0 (v1.4: Gemini ki asal ghalti dikhao · setup ki ghalti par file ki ginti nahi) · v2.411.0 (v1.3: Drive ka 'Sam' folder bhi · naam nahi badalta · 30 din se purani file nahi) · v2.410.0 (v1.2: 🔄 khud update — GitHub se naya code + naya Deploy) · v2.409.0 (v1.1: andar ke jagah-folder + 🎧 doGet) · v2.183.0: 🎙 MERI BAATEIN ka Google Apps Script (malik ke apne Google account / Drive mein chalta hai — PC nahi).
// App (awaz.js ⚙️ Setup) isay chaabi + Firestore URL (+ Gemini key, agar app mein save ho) bhar kar copy karti hai.
// Is file mein backtick / dollar-brace KABHI mat likho (String.raw) — Apps Script ka code seedha string hai.
const GAS = String.raw`// NT AWAZ — Meri baatein v2.0 (Blue Khata) · Google Apps Script — aap ke apne Google account mein, Google ke server par.
// Kaam: Drive ke folder "NT Awaz" (MacroDroid ki recording) + "NT Calls" (OnePlus ki call recording) mein NAYI awaz →
//   📍 jagah ka naam (Sheet ka "Jagahein" tab → warna Google Maps) → file ka naya naam "Jagah - 5 Nov 10-20" →
//   🤖 Gemini sun kar Roman Urdu notes → Sheet "Meri Baatein" (🎧 recording + 📍 map link) + Blue Khata app (🎙 Meri baatein).
// Recording kabhi NAHI mitti — phone aur Drive dono par rehti hai. AI sirf Gemini (notes).
// Chalana: function list mein "setup" chunein → ▶ Run → Allow. Bas. (dobara chalana bhi theek — kuch dohra nahi hota)
// v1.1: 📍 jagah wale andar ke folder (NT Awaz/<jagah>/) bhi · 🎧 app mein sunna: Deploy → New deployment → ⚙ Web app →
//   Execute as: Me · Who has access: Anyone → Deploy → link copy → Blue Khata 🎙 ⚙️ Setup ⑥ mein paste. (sirf sahi chaabi par awaz deta hai)
// v1.2: 🔄 KHUD UPDATE — roz subah 4 baje (aur app ke kehne par) GitHub se naya code dekhta hai; naya ho to apna code badal kar wohi
//   web app link naye version par khud Deploy karta hai. Chaabi / Gemini key wahi rehti hain (GitHub par kabhi nahi jatin).
//   Ek dafa: script.google.com/home/usersettings → Google Apps Script API: ON · Project Settings → ☑ Show appsscript.json → neeche ka
//   MANIFEST appsscript.json mein. Nayi ijazat (scope) wala update khud nahi lagta — app batati hai, setup dobara Run.
// v1.3: FolderSync phone ka NT Awaz Drive ke 'Sam' folder mein bhejta hai — dono naam chalte hain (naya folder nahi banta) ·
//   file ka NAAM ab nahi badalta (phone ka naam pehle se 'Ghar_30-11-2026_20-45' — Drive mein naam badle to FolderSync dohri file
//   bana sakta hai) · 30 din se purani file nahi (purani video waghera) · '{v=jgNm}' folder (17-18 Nov) = jagah khali.
// v1.4: Gemini key / model ki ghalti (SETUP:) = Google ki asal baat log + app mein (ping.err), file ki '3 dafa' ginti NAHI barhti;
//   model ki list mein flash na ho to koi bhi gemini model · v1.3 ki ghalti se gini hui ginti ek dafa saaf.
// v1.5: Google ki nayi key 'AQ.…' (beech mein nuqta) — app copy karte waqt nuqta mita deti thi = 'API key not valid'; ab nuqta
//   rehta hai aur key URL mein nahi, header (x-goog-api-key) mein jati hai.
// v1.6: Gemini kabhi khulasa / unwan LIST bana deta hai — app ka rule likhai (string) maangta hai = 403, baat Sheet mein thi app mein nahi.
//   Ab list = lines jor kar likhai; Sheet ki aakhri 2 din ki baatein ek dafa app ko dobara (jo pehle ja chuki woh waise hi).
// v1.7: 3 recording EK SAATH Gemini ko (fetchAll) = ~3 guna tez · purani recording SIRF 'Ghar' folder ki (30 din), baqi folder sirf
//   30 Nov se nayi (malik: 'baqi purani rehne do') · raat ka din ka khulasa gir raha tha (txt naam ki takrar) — theek; Ghar ki baatein
//   alag 'Ghar ka khulasa' mein (app ka tala) · app se ?day=YYYY-MM-DD (&gh=1) = abhi khulasa · ping mein baqi ginti (pend).
// v1.7.2: Drive ka poora chakkar ~100 s leta tha (hazaron purani files) — ab har 3 ghante ek dafa; beech mein yaad ki list (Cache) +
//   sirf aakhri 8 ghante ki nayi files. PEND mein waqt: w (chakkar) · p (files tayyar) · b (Gemini batch).
// v1.7.3: Sheet mein nayi baat ab NEECHE (appendRow, ek call) — upar qatar ghusane par bari Sheet 'Spreadsheets timed out' deti thi
//   (Gemini ka kaam zaya). Purani qataren upar waise hi; Sheet ko naya-pehle dekhna ho to Data → Sort (Din, Waqt).
// v1.8 (malik 6 Dec: 'Ghar wale folder ki recording nahi ban rahi · AI detail analysis nahi kar pa raha · AI meri baatein sun kar mashwara bhi de —
//   yahan ghalat baat hui, yahan sahi'): Ghar ki 85% recording AI 'khamosh' keh kar chhor deta tha (hukum: 'kaam ki baat na ho = khamosh') —
//   ab khamosh SIRF jab koi insaan bol hi na raha ho; ghar ki aam baat-cheet bhi likhi jati hai. Khulasa 8-15 lines tarteeb se + hisse
//   Ahem baatein · Faisle · Sahi baat · Behtar ho sakta tha · Mashwara (sab 'sum' ki likhai mein — app / rules nahi badle).
//   Aaj + kal ki Ghar wali 'khamosh' ek dafa dobara (REDO): baat nikle = Sheet ki wohi qatar badle + app mein naya note (<id>_2).
// v1.9: muft Gemini key — ek waqt mein EK recording · Blue Khata ke AI key popup ki nayi key khud (?gk=) · key ka 402 / 401 / 403 = SETUP (file ki ginti nahi).
// v2.0 (malik 23 Dec: '08 tareekh ke baad ka data hi maujood nahi'): v1.8 mein 8 Dec se Gemini ka 402 (prepaid khatam) har recording ki
//   ghalti gina — 3 dafa ke baad file hamesha chhoot. Ab ginti ek dafa saaf = 8 Dec se baad ki recordings dobara (naye pehle).
//   Muft key ki roz ki hadd poori = ruk kar agle chakkar mein (ginti nahi) — sab purani recordings mein kuch din lag sakte hain.
/* MANIFEST
{
  "timeZone": "Asia/Karachi",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp",
    "https://www.googleapis.com/auth/script.projects",
    "https://www.googleapis.com/auth/script.deployments"
  ],
  "webapp": { "executeAs": "USER_DEPLOYING", "access": "ANYONE_ANONYMOUS" }
}
MANIFEST */
var BK_KEY = '__BK_KEY__';
var BK_URL = '__BK_URL__';
var GEMINI_KEY = '__GEMINI_KEY__';          // khali ho to: Project Settings → Script properties → GEMINI_KEY
var FOLDERS = [['NT Awaz|Sam', 'mic'], ['NT Calls', 'call']];   // v1.3: 'a|b' = jo pehle se ho (na ho to pehla banta hai)
var RENAME = false;     // v1.3: Drive mein file ka naam mat badlo (FolderSync)
var OLD_DAYS = 30;      // v1.3: is se purani file nahi suni jati (v1.7: sirf Ghar folder)
var NEW_FROM = Date.UTC(2026, 10, 29, 19, 0);   // v1.7: Ghar ke ilawa sirf 30 Nov 2026 (Pakistan) se nayi
var PAR = 1;   // v1.9: muft key — ek waqt mein EK recording (pehle 3)
var PAR_OLD = 3;            // v1.7: ek saath kitni recording Gemini ko
var SHEET_NAME = 'Meri Baatein';
var TZ = 'Asia/Karachi';
var VER = '2.0';
var SRC = 'https://samiullah-878.github.io/Noor-traders-/awaz-gas.js';
var P = PropertiesService.getScriptProperties();
var HEAD = ['Din', 'Waqt', 'Jagah', 'Kis se', 'Unwan', 'Khulasa', 'Wade · paise · maal', 'Kaam', 'Recording', 'Map', 'Qisam', 'id'];

function setup() {
  FOLDERS.forEach(function (f) { folderOf(f[0]); });
  var ss = book();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['kaam', 'raat', 'nayaVer'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('kaam').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('raat').timeBased().atHour(23).nearMinute(30).everyDays(1).inTimezone(TZ).create();
  ScriptApp.newTrigger('nayaVer').timeBased().atHour(4).everyDays(1).inTimezone(TZ).create();
  console.log('✅ Tayyar. Sheet: ' + ss.getUrl());
  kaam();
}

function folderOf(name) {
  var L = String(name).split('|');
  for (var i = 0; i < L.length; i++) { var it = DriveApp.getFoldersByName(L[i]); if (it.hasNext()) return it.next(); }
  return DriveApp.createFolder(L[0]);
}
function book() {
  var id = P.getProperty('SHEET'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(SHEET_NAME); P.setProperty('SHEET', ss.getId()); }
  var b = ss.getSheetByName('Baatein');
  if (!b) {
    b = ss.getSheets()[0]; b.setName('Baatein');
    b.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#223b6d').setFontColor('#ffffff');
    b.setFrozenRows(1); b.setColumnWidths(1, 4, 110); b.setColumnWidth(5, 220); b.setColumnWidth(6, 380); b.setColumnWidths(7, 2, 260); b.hideColumns(12);
  }
  if (!ss.getSheetByName('Jagahein')) {
    var j = ss.insertSheet('Jagahein');
    j.getRange(1, 1, 1, 3).setValues([['Naam (jaise Dukan, Ghar, Bega home)', 'Location: Google Maps mein jagah par ungli rakhein → upar ke number (32.12345, 73.12345) copy → yahan paste', 'Ghera (meter)']]).setFontWeight('bold').setWrap(true);
    j.setColumnWidth(1, 220); j.setColumnWidth(2, 420); j.setColumnWidth(3, 110); j.setFrozenRows(1);
  }
  if (!ss.getSheetByName('Khulasa')) {
    var k = ss.insertSheet('Khulasa');
    k.getRange(1, 1, 1, 3).setValues([['Din', 'Din ka khulasa', 'Kaam']]).setFontWeight('bold');
    k.setColumnWidth(1, 110); k.setColumnWidth(2, 520); k.setColumnWidth(3, 360); k.setFrozenRows(1);
  }
  return ss;
}

// ---------- har 10 min: nayi awaz ----------
function kaam() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(2000)) return;
  try {
    upTrig();
    if (P.getProperty('FCLR') !== '2.0') {   // v2.0: 8 Dec se Gemini 402 (paisa khatam) har file ki ginti barhata raha (v1.8) = 3 dafa ke baad hamesha chhoot — ek dafa saaf, sab dobara
      var pa = P.getProperties(); Object.keys(pa).forEach(function (k) { if (/^f_/.test(k)) P.deleteProperty(k); }); P.deleteProperty('ERR'); P.setProperty('FCLR', '2.0');
    }
    var ss = book(), sh = ss.getSheetByName('Baatein'), t0 = Date.now();
    if (P.getProperty('RSND') !== '1.6') { try { resend(sh); } catch (e) { console.log('resend: ' + e); } P.setProperty('RSND', '1.6'); }   // v1.6: ek dafa
    var last = sh.getLastRow(), done = {}, rl = [];
    REDO = {};
    if (P.getProperty('REDO') !== '1.8') { redoMake(sh, last); P.setProperty('REDO', '1.8'); }   // v1.8: aaj + kal ki Ghar wali 'khamosh' ek dafa dobara
    try { rl = JSON.parse(P.getProperty('REDO_L') || '[]'); } catch (e) { rl = []; }
    var rset = {}; rl.forEach(function (r) { rset[r[0]] = r[1]; });
    if (last > 1) sh.getRange(2, 12, last - 1, 1).getValues().forEach(function (r, i) { var id = String(r[0] || ''); if (!id) return; if (rset[id] != null) REDO[id] = i + 2; else done[id] = 1; });
    // v1.7.2: poora Drive ka chakkar (~100 s, hazaron files) har 3 ghante; beech mein yaad ki list + sirf aakhri 8 ghante ki nayi files
    var CH = CacheService.getScriptCache(), memo = null, full = false, seen = {}, list = [];
    try { memo = JSON.parse(CH.get('TODO') || 'null'); } catch (e) { memo = null; }
    if (!memo || Date.now() - Number(P.getProperty('WALKAT') || 0) > 3 * 3600e3) full = true;
    var add = function (x) { if (seen[x.id] || done[x.id] || Number(P.getProperty('f_' + x.id) || 0) >= 3) return; seen[x.id] = 1; list.push(x); };
    FOLDERS.forEach(function (f) {
      walk(folderOf(f[0]), '', 0, function (file, jg) {
        var id = file.getId();
        if (done[id] || seen[id] || !isAudio(file.getName())) return;
        if (Date.now() - file.getLastUpdated().getTime() < 90000) return;   // abhi aa rahi hai
        var t = file.getDateCreated().getTime();
        if (t < floorOf(jg, f[1])) return;   // v1.7: purani sirf Ghar (30 din), baqi sirf 30 Nov se
        add({ id: id, file: file, kind: f[1], jg: jg, t: t });
      }, full ? 0 : Date.now() - 8 * 3600e3);   // FolderSync der se bheje to bhi (8 ghante)
    });
    if (!full) memo.forEach(function (r) { add({ id: r[0], kind: r[1], jg: r[2], t: r[3] }); });
    rl.forEach(function (r) { if (REDO[r[0]]) add({ id: r[0], kind: 'mic', jg: 'Ghar', t: r[1] }); });
    list.sort(function (a, b) { return b.t - a.t; });   // v1.1: naya pehle (purani baqi baad mein)
    if (full) P.setProperty('WALKAT', String(Date.now()));
    var rdone = {};
    var i = 0, made = 0, stop = false, tw = Date.now() - t0, bt = [], tp = 0;   // v1.7.1: waqt ka naap (walk / har batch)
    while (i < list.length && !stop) {
      if (Date.now() - t0 > 225000) break;   // v1.7: ek chakkar ~60 s — Google ki 6 min hadd se pehle ruko (baqi agli dafa)
      var batch = [], p0 = Date.now();
      while (batch.length < PAR && i < list.length) {
        var x = list[i++];
        try { if (!x.file) x.file = DriveApp.getFileById(x.id); var c = ctxOf(ss, x.file, x.kind, x.jg), by = x.file.getBlob().getBytes(); c.x = x; if (by.length > 14 * 1024 * 1024) c.big = 1; else c.req = reqOf(c, by); batch.push(c); }
        catch (e) { if (bad(x, e)) { stop = true; break; } }
      }
      var par = batch.filter(function (c) { return c.req; }), res = [], b0 = Date.now(); tp += b0 - p0;
      if (par.length) { try { res = UrlFetchApp.fetchAll(par.map(function (c) { return c.req; })); } catch (e) { res = []; console.log('fetchAll: ' + e); par.forEach(function (c) { c.big = 1; }); } }
      batch.forEach(function (c) {
        if (stop) return;
        try {
          var ai = c.big ? suno(c.file.getBlob(), c.mime, c.kind, c.m, c.place) : aiOf(res[par.indexOf(c)], c);
          put(ss, sh, c, ai); made++; P.deleteProperty('f_' + c.file.getId()); P.deleteProperty('ERR');
          if (REDO[c.x.id]) { delete REDO[c.x.id]; rdone[c.x.id] = 1; }
        } catch (e) { if (bad(c.x, e)) stop = true; }
      });
      bt.push(Math.round((Date.now() - b0) / 1000));
    }
    if (rl.length) { var rl2 = rl.filter(function (r) { return !rdone[r[0]] && Number(P.getProperty('f_' + r[0]) || 0) < 3; }); if (rl2.length) P.setProperty('REDO_L', JSON.stringify(rl2)); else P.deleteProperty('REDO_L'); }
    var gh = 0, keep = []; for (var q = i; q < list.length; q++) { if (/^ghar$/i.test(list[q].jg)) gh++; if (keep.length < 1300) keep.push([list[q].id, list[q].kind, list[q].jg, list[q].t]); }
    try { CH.put('TODO', JSON.stringify(keep), 21600); } catch (e) { P.deleteProperty('WALKAT'); }   // v1.7.2: yaad na rahi = agli dafa poora chakkar
    if (i < list.length || made || P.getProperty('PEND')) P.setProperty('PEND', JSON.stringify({ n: list.length - made, gh: gh, made: made, at: Date.now(), w: Math.round(tw / 1000), p: Math.round(tp / 1000), b: bt, f: full ? 1 : 0 }));   // v1.7: app mein '⏳ N baqi'
  } finally { lock.releaseLock(); }
}
var REDO = {};   // v1.8: id -> Sheet ki qatar (dobara sun-ni hain)
function redoMake(sh, last) {
  if (last < 2) return;
  var V = sh.getRange(2, 1, last - 1, 12).getValues(), from = Utilities.formatDate(new Date(Date.now() - 2 * 864e5), TZ, 'yyyy-MM-dd'), L = [];
  V.forEach(function (r) {
    var day = r[0] instanceof Date ? Utilities.formatDate(r[0], TZ, 'yyyy-MM-dd') : String(r[0] || '');
    if (day < from || !/^ghar$/i.test(String(r[2] || '').trim()) || !/khamosh/.test(String(r[4] || '')) || !r[11]) return;
    var tm = String(r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'HH:mm') : r[1] || '00:00').split(':');
    L.push([String(r[11]), new Date(day + 'T00:00:00+05:00').getTime() + (Number(tm[0]) || 0) * 3600e3 + (Number(tm[1]) || 0) * 60e3]);
  });
  L.sort(function (a, b) { return b[1] - a[1]; });
  if (L.length) P.setProperty('REDO_L', JSON.stringify(L.slice(0, 200)));
}
// v1.7: ek file ki ghalti — true = poora chakkar roko (key / hadd)
function bad(x, e) {
  var em = String(e && e.message || e);
  console.log('✕ ' + x.file.getName() + ': ' + em);
  if (/^SETUP:|Gemini key nahi/.test(em)) { P.setProperty('ERR', JSON.stringify({ at: Date.now(), m: em.replace(/^SETUP:\s*/, '').slice(0, 300) })); return true; }   // v1.4: key / model ka masla — file ka qasoor nahi
  if (/limit|quota|429|RESOURCE_EXHAUSTED/i.test(em)) return true;   // Gemini ki hadd — baad mein (ginti nahi)
  if (/Gemini 5\d\d|timed out|Timeout|Address unavailable|DNS/i.test(em)) return false;   // v1.7: Google / net ka waqti masla — ginti nahi, agli dafa phir
  var n = Number(P.getProperty('f_' + x.file.getId()) || 0) + 1; P.setProperty('f_' + x.file.getId(), String(n));
  return false;
}
// v1.7 (malik: 'only Ghar ki bana de, baqi purani recording rehne de · Ghar wali sirf folder hai'): Ghar folder = 30 din, baqi = 30 Nov se
function floorOf(jg, kind) { return kind === 'mic' && /^ghar$/i.test(String(jg || '')) ? Date.now() - OLD_DAYS * 864e5 : NEW_FROM; }
// v1.1: MacroDroid ab har jagah ka alag folder banata hai (NT Awaz/Ghar/…) — andar ke folder bhi (2 tah tak); Calls (csv) khud chhoot jati hai
function walk(folder, jg, depth, cb, since) {
  var it = null, fl = Math.max(depth === 0 ? NEW_FROM : floorOf(jg, 'mic'), since ? since + 864e5 : 0);   // v1.7.2: since = sirf nayi
  try { it = folder.searchFiles("modifiedDate > '" + Utilities.formatDate(new Date(fl - 864e5), 'UTC', "yyyy-MM-dd'T'HH:mm:ss") + "' and trashed = false"); it.hasNext(); } catch (e) { it = null; }   // v1.7: sirf zaroori din ki files (hazaron purani file har dafa nahi gin-ni) — na chale to purana raasta
  if (!it) it = folder.getFiles();
  while (it.hasNext()) cb(it.next(), jg);
  if (depth >= 2) return;
  var sub = folder.getFolders();
  while (sub.hasNext()) { var s = sub.next(), nm = s.getName(); if (/^calls$/i.test(nm)) continue; walk(s, depth === 0 ? (/\{v=/.test(nm) ? '' : nm) : jg, depth + 1, cb, since); }
}
function isAudio(n) { return /\.(aac|m4a|mp3|wav|ogg|opus|flac|amr|3gp|3gpp|mp4)$/i.test(n); }

function ek(ss, sh, file, kind, jg) {   // ek file (purana seedha raasta)
  var c = ctxOf(ss, file, kind, jg);
  put(ss, sh, c, suno(file.getBlob(), c.mime, kind, c.m, c.place));
}
function ctxOf(ss, file, kind, jg) {
  var name = file.getName(), m = meta(name, kind, file.getDateCreated());
  var place = kind !== 'mic' ? '' : (jg && !/^doosri jagah$/i.test(jg)) ? jg : jagah(ss, m.lat, m.lng);
  var when = Utilities.formatDate(m.at, TZ, 'd MMM HH-mm'), ext = (name.match(/\.[a-z0-9]+$/i) || [''])[0];
  var nn = kind === 'call' ? ('Call - ' + (m.who || 'number') + ' - ' + when) : ((place || 'Bahar') + ' - ' + when);
  nn = nn.replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + ext;
  if (RENAME && name !== nn && !/^NT_/.test(nn)) { try { file.setName(nn); } catch (e) { console.log('naam nahi badla: ' + e); } }
  return { file: file, kind: kind, m: m, place: place, nn: nn, mime: mimeOf(name) };
}
function reqOf(c, bytes) {   // v1.7: fetchAll ke liye Gemini ki darkhwast (ask jaisi)
  return { url: 'https://generativelanguage.googleapis.com/v1beta/models/' + model() + ':generateContent', method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: gh(),
    payload: JSON.stringify({ contents: [{ role: 'user', parts: [{ inline_data: { mime_type: c.mime, data: Utilities.base64Encode(bytes) } }, { text: promptOf(c.kind, c.m, c.place) }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } }) };
}
function aiOf(r, c) {
  if (!r) throw Error('Gemini 500: jawab nahi aaya');
  var code = r.getResponseCode(), t = r.getContentText();
  if (code === 404 || (code === 400 && c.mime === 'audio/mp4')) return suno(c.file.getBlob(), c.mime, c.kind, c.m, c.place);   // model badla / m4a — purana raasta khud sambhalta hai
  return jsonOf(code, t);
}
function put(ss, sh, c, ai) {
  var file = c.file, kind = c.kind, m = c.m, place = c.place, nn = c.nn;
  var day = Utilities.formatDate(m.at, TZ, 'yyyy-MM-dd'), tm = Utilities.formatDate(m.at, TZ, 'HH:mm');
  var map = m.lat ? 'https://maps.google.com/?q=' + m.lat + ',' + m.lng : '';
  var wd = [].concat(ai.wade || [], ai.paise || [], ai.maal || []).map(String).filter(String).join('\n');
  var who = kind === 'call' ? (m.who || '') : [].concat(ai.log || []).map(String).join(', ');
  var kaamL = [].concat(ai.kaam || []).map(String).filter(String);
  ai.unwan = txt(ai.unwan); ai.khulasa = ai.khamosh ? '' : sumOf(ai);   // v1.6: list ho to bhi likhai · v1.8: hisse saath
  var rr = c.x && REDO[c.x.id] ? REDO[c.x.id] : 0;   // v1.8: dobara suni (pehle 'khamosh' thi)
  if (rr && ai.khamosh) return;
  var row = [[day, tm, place || (kind === 'call' ? 'Call' : ''), who, ai.khamosh ? '(khamosh / sirf shor)' : (ai.unwan || ''), ai.khulasa || '', wd,
    kaamL.map(function (k) { return '☐ ' + k; }).join('\n'), '=HYPERLINK("' + file.getUrl() + '","▶ Suno")', map ? '=HYPERLINK("' + map + '","📍 Map")' : '', kind === 'call' ? 'Call' : 'Awaz', file.getId()]];
  if (rr) { sh.getRange(rr, 1, 1, HEAD.length).setValues(row).setFontColor('#000000'); }
  else sh.appendRow(row[0]);   // v1.7.3: neeche EK call — upar qatar ghusana (insertRowAfter) bari Sheet par 'Spreadsheets timed out' deta tha
  if (ai.khamosh && !rr) { try { sh.getRange(sh.getLastRow(), 1, 1, HEAD.length).setFontColor('#9aa3b2'); } catch (e) {} }
  bk(file.getId() + (rr ? '_2' : ''), { at: m.at.getTime(), day: day, tm: tm, pl: place, lat: m.lat, lng: m.lng, src: kind, who: who, tt: ai.unwan || '', sum: ai.khulasa || '', wd: wd, ks: kaamL, au: file.getUrl(), mp: map, kh: !!ai.khamosh, fn: nn });
}

// file ke naam se waqt / jagah / kis se — MacroDroid: NT_2026-11-5_10-20_32.12345,73.12345.aac
function meta(name, kind, created) {
  var a = name.match(/NT_(\d{4})-(\d{1,2})-(\d{1,2})_(\d{1,2})-(\d{1,2})(?:_(-?\d{1,3}\.\d+),\s*(-?\d{1,3}\.\d+))?/);
  if (a) {
    var d = new Date(Date.UTC(+a[1], +a[2] - 1, +a[3], +a[4] - 5, +a[5]));   // Pakistan +5
    return { at: d, lat: a[6] ? Number(a[6]) : 0, lng: a[7] ? Number(a[7]) : 0, who: '' };
  }
  // v1.1: jagah wala naam — Ghar_30-11-2026_10-20 (+ _32.12345_73.12345 anjaan jagah par)
  var j = name.match(/_(\d{1,2})-(\d{1,2})-(\d{4})_(\d{1,2})-(\d{1,2})(?:_(-?\d{1,3}\.\d+)_(-?\d{1,3}\.\d+))?/);
  if (j) {
    var dj = new Date(Date.UTC(+j[3], +j[2] - 1, +j[1], +j[4] - 5, +j[5]));
    if (!isNaN(dj.getTime())) return { at: dj, lat: j[6] ? Number(j[6]) : 0, lng: j[7] ? Number(j[7]) : 0, who: '' };
  }
  var b = name.match(/(20\d{2})[-_]?(\d{2})[-_]?(\d{2})[-_ ]?(\d{2})[-_.:]?(\d{2})(?:[-_.:]?(\d{2}))?/);
  if (!b) { b = name.match(/(?:^|\D)(2\d)(0[1-9]|1[0-2])([0-3]\d)([0-2]\d)([0-5]\d)([0-5]\d)?(?=\D|$)/); if (b) b = [b[0], '20' + b[1], b[2], b[3], b[4], b[5], b[6]]; }   // 261105101530 (yyMMddHHmmss)
  var at = b ? new Date(Date.UTC(+b[1], +b[2] - 1, +b[3], +b[4] - 5, +b[5], +(b[6] || 0))) : created;
  if (!(at instanceof Date) || isNaN(at.getTime())) at = created;
  var who = name.replace(/\.[a-z0-9]+$/i, '').replace(b ? b[0] : /$^/, ' ').replace(/call\s*recording|recording|call|record/ig, ' ').replace(/[@_()[\]{}-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return { at: at, lat: 0, lng: 0, who: who.slice(0, 60) };
}
function mimeOf(n) { var e = (n.match(/\.([a-z0-9]+)$/i) || ['', ''])[1].toLowerCase(); return { aac: 'audio/aac', mp3: 'audio/mp3', wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', m4a: 'audio/mp4', mp4: 'video/mp4', '3gp': 'video/3gpp', '3gpp': 'video/3gpp', amr: 'audio/amr' }[e] || 'audio/aac'; }

// ---------- 📍 jagah ka naam ----------
function jagah(ss, lat, lng) {
  if (!lat || !lng) return '';
  var rows = (ss.getSheetByName('Jagahein').getDataRange().getValues() || []).slice(1), best = null;
  rows.forEach(function (r) {
    var nm = String(r[0] || '').trim(), c = coords(String(r[1] || '')), rad = Number(r[2]) || 150;
    if (!nm || !c) return;
    var d = dist(lat, lng, c[0], c[1]);
    if (d <= rad && (!best || d < best.d)) best = { nm: nm, d: d };
  });
  if (best) return best.nm;
  var ck = 'g_' + lat.toFixed(3) + ',' + lng.toFixed(3), cache = CacheService.getScriptCache(), hit = cache.get(ck) || P.getProperty(ck);
  if (hit) return hit;
  var nm = '';
  try {
    var res = Maps.newGeocoder().setLanguage('en').reverseGeocode(lat, lng), r0 = res && res.results && res.results[0];
    if (r0) {
      var pick = function (ts) { for (var i = 0; i < ts.length; i++) { var c = (r0.address_components || []).filter(function (x) { return x.types.indexOf(ts[i]) >= 0; })[0]; if (c) return c.long_name; } return ''; };
      var small = pick(['point_of_interest', 'establishment', 'premise', 'neighborhood', 'sublocality_level_2', 'sublocality_level_1', 'sublocality', 'route']);
      var city = pick(['locality', 'administrative_area_level_3', 'administrative_area_level_2']);
      nm = [small, city].filter(function (x, i, a) { return x && a.indexOf(x) === i && !/^[A-Z0-9+]{4,}\+/.test(x); }).join(', ');
    }
  } catch (e) { console.log('Maps: ' + e); }
  nm = nm || (lat.toFixed(4) + ', ' + lng.toFixed(4));
  cache.put(ck, nm, 21600); try { P.setProperty(ck, nm); } catch (e) {}
  return nm;
}
function coords(s) {
  var m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
function dist(a, b, c, d) { var R = 6371000, r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * R; }

// ---------- 🤖 Gemini ----------
function gh() { return { 'x-goog-api-key': gkey() }; }   // v1.5: key URL mein nahi
function gkey() { var k = P.getProperty('GEMINI_KEY') || GEMINI_KEY || '';   // v1.9: app ki bheji key (property) pehle
  if (!k || /^__/.test(k)) throw Error('SETUP: Gemini key nahi — Script properties mein GEMINI_KEY daalein'); return k; }
function model(fresh) {
  var c = P.getProperty('MODEL'), at = Number(P.getProperty('MODEL_AT') || 0);
  if (c && !fresh && Date.now() - at < 7 * 864e5) return c;
  var r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: gh(), muteHttpExceptions: true });
  var rc = r.getResponseCode(), rt = r.getContentText(), rj = {};
  try { rj = JSON.parse(rt); } catch (e) { rj = {}; }
  if (rc !== 200) throw Error('SETUP: Gemini ki list ' + rc + ': ' + String((rj.error && rj.error.message) || rt).slice(0, 220));   // v1.4: Google ki asal baat
  var all = (rj.models || []).filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; }).map(function (m) { return String(m.name || '').replace(/^models\//, ''); });
  var bad = /image|tts|live|embed|audio-dialog|native-audio|aqa|robotics|learnlm|gemma/;
  var pick = all.filter(function (n) { return /gemini/.test(n) && /flash/.test(n) && !bad.test(n); });
  if (!pick.length) pick = all.filter(function (n) { return /gemini/.test(n) && !bad.test(n); });   // v1.4: flash na ho to koi bhi gemini
  var L = pick.map(function (n) { var v = Number((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]); return { n: n, s: v * 10 - (/lite/.test(n) ? 3 : 0) - (/preview|exp/.test(n) ? 5 : 0) - (/pro/.test(n) ? 2 : 0) }; });
  L.sort(function (a, b) { return b.s - a.s; });
  if (!L.length) throw Error('SETUP: Gemini model nahi mila (key ki list mein ' + all.length + ': ' + all.slice(0, 4).join(', ') + ')');
  P.setProperty('MODEL', L[0].n); P.setProperty('MODEL_AT', String(Date.now()));
  return L[0].n;
}
function ask(parts, tries) {
  var mdl = model(tries === 9);
  var r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + mdl + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: gh(),
    payload: JSON.stringify({ contents: [{ role: 'user', parts: parts }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } }) });
  var code = r.getResponseCode(), t = r.getContentText();
  if (code === 404 && tries !== 9) return ask(parts, 9);   // model band ho gaya — Google ki list se naya
  return jsonOf(code, t);
}
function jsonOf(code, t) {
  if (code === 429) throw Error('Gemini limit (429) — baad mein');
  if (code === 402 || code === 401 || code === 403) throw Error('SETUP: Gemini key ' + code + ' (paisa khatam / key ghalat) — Blue Khata Settings mein AI key badlein: ' + t.slice(0, 120));   // v1.9: file ka qasoor nahi, chakkar roko
  if (code !== 200) throw Error('Gemini ' + code + ': ' + t.slice(0, 200));
  var j = JSON.parse(t), out = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ''; }).join('');
  try { return JSON.parse(out.replace(/^[^{]*/, '').replace(/[^}]*$/, '')); } catch (e) { return { khulasa: out.slice(0, 1500) }; }
}
function promptOf(kind, m, place) {   // v1.7: alag (fetchAll bhi isi se) · v1.8: tafseel + mashwara + Ghar
  var when = Utilities.formatDate(m.at, TZ, 'd MMM yyyy, h:mm a'), gharM = /^ghar$/i.test(String(place || ''));
  return 'Ye Pakistan ke ek dukandar (Samiullah, Noor Traders — kiryana / wholesale) ke phone ki RECORDING hai' + (kind === 'call' ? ' — PHONE CALL' + (m.who ? ' (' + m.who + ')' : '') : '') + '. Waqt: ' + when + (place ? ', jagah: ' + place : '') + '.\n'
    + (gharM ? 'Yeh GHAR ki recording hai: ghar walon / bachon / mehmanon se aam baat-cheet bhi ZAROOR likho (karobar ki baat hona zaroori nahi). Phone door para ho sakta hai — halki awaz par bhi poori koshish karo.\n' : '')
    + 'Baatein Urdu, Punjabi ya English mein ho sakti hain. Jo sunai de us se likho — apni taraf se kuch mat banao, naam / raqam andaze se mat likho; jo hissa samajh na aaye us ko chhor do.\n'
    + 'SIRF ye JSON do. Sab likhai ROMAN URDU mein (Latin harf) — Urdu ya Hindi script KABHI nahi:\n'
    + '{"khamosh": false, "unwan": "8 lafz tak", "khulasa": "8-15 lines, TARTEEB se — kis ne kya kaha, kya jawab mila, baat kahan khatam hui", "ahem": ["sab se zaroori baatein"], "faisle": ["jo tay hua / jo faisla hua"], "sahi": ["Samiullah ne jo baat / rawaiya ACHHA rakha — kyun achha"], "ghalat": ["Samiullah ki jo baat / rawaiya behtar ho sakta tha — narmi se, kyun"], "mashwara": ["agli dafa kya karein — chhota, amli mashwara"], "log": ["jin se baat hui — naam / rishta / dukan"], "wade": ["kis ne kya wada kiya, kab tak"], "paise": ["raqam + kis cheez ki / kis ko"], "maal": ["item + tadad / rate"], "kaam": ["malik ke karne wale kaam — chhota hukum"]}\n'
    + 'sahi / ghalat / mashwara SIRF Samiullah ki apni baat aur rawaiye par, sirf jab recording se saaf nazar aaye (warna khali list []) — imandari se magar izzat ke saath; doosron par faisla mat sunao.\n'
    + 'Agar koi insaan bol hi na raha ho (sirf khamoshi, shor, gaana ya TV) ya ek lafz bhi samajh na aaye to sirf: {"khamosh": true}. Insaan bol rahe hon to khamosh mat kaho.';
}
// v1.8: khulasa + hisse = ek likhai (app ka 'sum', Sheet ka Khulasa khana)
function sumOf(ai) {
  var out = txt(ai.khulasa), sec = function (h, x) { var L = [].concat(x || []).map(function (y) { return txt(y).trim(); }).filter(String); if (L.length) out += '\n\n' + h + '\n' + L.map(function (y) { return '• ' + y; }).join('\n'); };
  sec('⭐ Ahem baatein', ai.ahem); sec('🤝 Faisle', ai.faisle); sec('✅ Sahi baat', ai.sahi); sec('⚠️ Behtar ho sakta tha', ai.ghalat); sec('💡 Mashwara', ai.mashwara);
  return out.slice(0, 3900);
}
function suno(blob, mime, kind, m, place) {
  var prompt = promptOf(kind, m, place);
  var bytes = blob.getBytes(), part;
  if (bytes.length > 14 * 1024 * 1024) part = { file_data: { mime_type: mime, file_uri: upload(bytes, mime) } };
  else part = { inline_data: { mime_type: mime, data: Utilities.base64Encode(bytes) } };
  try { return ask([part, { text: prompt }]); }
  catch (e) {
    if (/400/.test(String(e.message)) && mime === 'audio/mp4') { if (part.inline_data) part.inline_data.mime_type = 'video/mp4'; else part.file_data.mime_type = 'video/mp4'; return ask([part, { text: prompt }]); }
    throw e;
  }
}
function upload(bytes, mime) {   // bari file (lambi call) — Gemini Files API
  var s = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/upload/v1beta/files', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-goog-api-key': gkey(), 'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': String(bytes.length), 'X-Goog-Upload-Header-Content-Type': mime },
    payload: JSON.stringify({ file: { display_name: 'nt-awaz' } }) });
  var h = s.getAllHeaders(), url = h['x-goog-upload-url'] || h['X-Goog-Upload-URL'] || h['X-Goog-Upload-Url'];
  if (!url) throw Error('upload shuru nahi hua: ' + s.getContentText().slice(0, 150));
  var u = UrlFetchApp.fetch(url, { method: 'post', contentType: mime, payload: bytes, muteHttpExceptions: true, headers: { 'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize' } });
  var f = (JSON.parse(u.getContentText()) || {}).file || {};
  for (var i = 0; i < 20 && f.state === 'PROCESSING'; i++) { Utilities.sleep(3000); f = JSON.parse(UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/' + f.name, { headers: gh() }).getContentText()); }
  if (!f.uri) throw Error('upload nahi hua');
  return f.uri;
}

// ---------- 🎧 v1.1: app mein sunna — Blue Khata isi link se awaz mangwati hai (sirf sahi chaabi, sirf NT Awaz / NT Calls ki file) ----------
function doGet(e) {
  var p = (e && e.parameter) || {};
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  if (!BK_KEY || /^__/.test(BK_KEY) || String(p.k || '') !== BK_KEY) return out({ ok: 0, e: 'chaabi ghalat' });
  if (p.ping) { var er = null, pd = null; try { er = JSON.parse(P.getProperty('ERR') || 'null'); pd = JSON.parse(P.getProperty('PEND') || 'null'); } catch (x) { er = null; } return out({ ok: 1, v: VER, up: upLast(), err: er, pend: pd }); }
  if (p.day) { try { return out(dayKh(String(p.day), p.gh === '1')); } catch (x) { return out({ ok: 0, e: String(x && x.message || x).slice(0, 200) }); } }   // v1.7: app ka 📅 Khulasa chip
  if (p.up) return out(nayaVer('app'));
  if (p.gk) {   // v1.9: 🔑 Blue Khata ka AI key popup — nayi Gemini key (hex) yahan khud lag jati hai (script dobara paste nahi)
    var hx = String(p.gk).replace(/[^0-9a-f]/g, ''), gk = '';
    for (var gi = 0; gi + 1 < hx.length; gi += 2) gk += String.fromCharCode(parseInt(hx.substr(gi, 2), 16));
    if (gk.length < 20 || /[^\x21-\x7e]/.test(gk)) return out({ ok: 0, e: 'key theek nahi' });
    P.setProperty('GEMINI_KEY', gk); P.deleteProperty('MODEL'); P.deleteProperty('MODEL_AT'); P.deleteProperty('ERR');
    return out({ ok: 1, v: VER, gk: gk.length });
  }
  var id = String(p.id || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!id) return out({ ok: 0, e: 'file ka id nahi' });
  try {
    var f = DriveApp.getFileById(id);
    if (!ours(f)) return out({ ok: 0, e: 'yeh file NT Awaz / NT Calls ki nahi' });
    var by = f.getBlob().getBytes();
    if (by.length > 40 * 1024 * 1024) return out({ ok: 0, e: 'file bohat bari (' + Math.round(by.length / 1048576) + ' MB)' });
    return out({ ok: 1, v: VER, n: f.getName(), m: mimeOf(f.getName()), s: by.length, b: Utilities.base64Encode(by) });
  } catch (er) { return out({ ok: 0, e: String(er && er.message || er).slice(0, 200) }); }
}
function ours(f) {
  var top = [].concat.apply([], FOLDERS.map(function (x) { return x[0].split('|'); })), lvl = [f];
  for (var d = 0; d < 4 && lvl.length; d++) {
    var nx = [];
    for (var i = 0; i < lvl.length; i++) { var it = lvl[i].getParents(); while (it.hasNext()) { var q = it.next(); if (top.indexOf(q.getName()) >= 0) return true; nx.push(q); } }
    lvl = nx;
  }
  return false;
}

// ---------- 🔄 v1.2: khud update (GitHub ka naya code → isi project mein → wohi web app link naye version par) ----------
function upLast() { try { return JSON.parse(P.getProperty('UPD') || 'null'); } catch (e) { return null; } }
function upTrig() {   // purane setup wale project mein roz ka trigger khud
  if (P.getProperty('UPT') === VER) return;
  try { if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'nayaVer'; })) ScriptApp.newTrigger('nayaVer').timeBased().atHour(4).everyDays(1).inTimezone(TZ).create(); P.setProperty('UPT', VER); } catch (e) { console.log('upTrig: ' + e); }
}
function vNum(v) { return String(v || '0').split('.').map(function (x) { return Number(x) || 0; }); }
function vNewer(a, b) { var x = vNum(a), y = vNum(b); for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; }
function apiErr(r, what) {
  var c = r.getResponseCode(), t = r.getContentText();
  if (c === 403 && /has not been used in project|SERVICE_DISABLED/i.test(t)) return 'khud update band: Google is script ke (chhupe) project mein Apps Script API nahi kholta — update haath se (Script copy + paste)';   // v1.5: user setting ON hone par bhi
  if (c === 403 && /has not (been )?(used|enabled)|Apps Script API/i.test(t)) return 'Apps Script API band — script.google.com/home/usersettings par Google Apps Script API: ON';
  if (c === 403 || c === 401) return 'ijazat nahi (' + what + ') — appsscript.json ka MANIFEST lagayein aur setup dobara Run';
  return what + ' ' + c + ': ' + t.slice(0, 160);
}
function nayaVer(why) {
  var st = { at: Date.now(), v: VER, why: typeof why === 'string' ? why : 'roz', ok: 0 }, old = upLast();
  if (why === 'app' && old && Date.now() - old.at < 60000) return old;   // app baar baar na dabaye
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) { st.m = 'pehle se chal raha hai'; return st; }
  try {
    var r = UrlFetchApp.fetch(SRC + '?t=' + Date.now(), { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw Error('GitHub ' + r.getResponseCode());
    var js = r.getContentText(), bt = String.fromCharCode(96), a = js.indexOf('String.raw' + bt);
    if (a < 0) throw Error('GitHub par naya code nahi mila');
    a += 11; var b = js.indexOf(bt, a); if (b < 0) throw Error('GitHub ka code adhoora');
    var src = js.slice(a, b), nv = (src.match(/var VER = '([0-9.]+)'/) || [])[1];
    if (!nv || src.indexOf('function doGet') < 0 || src.indexOf('function kaam') < 0) throw Error('GitHub ka code theek nahi');
    st.nv = nv;
    if (!vNewer(nv, VER)) { st.ok = 1; st.m = 'taza hai (v' + VER + ')'; return st; }
    var U = '__', g0 = /^__/.test(GEMINI_KEY) ? U + 'GEMINI_KEY' + U : GEMINI_KEY;
    src = src.replace(U + 'BK_KEY' + U, BK_KEY).replace(U + 'BK_URL' + U, BK_URL).replace(U + 'GEMINI_KEY' + U, g0);
    var id = ScriptApp.getScriptId(), H = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, API = 'https://script.googleapis.com/v1/projects/' + id;
    var g = UrlFetchApp.fetch(API + '/content', { headers: H, muteHttpExceptions: true });
    if (g.getResponseCode() !== 200) throw Error(apiErr(g, 'code parhna'));
    var files = (JSON.parse(g.getContentText()).files || []).map(function (f) { return { name: f.name, type: f.type, source: f.source }; });
    var js2 = files.filter(function (f) { return f.type === 'SERVER_JS'; }), main = js2.filter(function (f) { return /NT AWAZ/.test(f.source || ''); })[0] || js2[0];
    if (!main) throw Error('project mein code ki file nahi');
    main.source = src;
    var mf = files.filter(function (f) { return f.type === 'JSON' && f.name === 'appsscript'; })[0], nm = (src.match(/\/\* MANIFEST([\s\S]*?)MANIFEST \*\//) || [])[1];
    if (mf && nm) {
      var nj = JSON.parse(nm), oj = JSON.parse(mf.source || '{}'), have = oj.oauthScopes || [];
      var extra = (nj.oauthScopes || []).filter(function (x) { return have.indexOf(x) < 0; });
      if (extra.length) { st.need = 'ijazat'; throw Error('naye version ko nayi ijazat chahiye — app ⚙️ Setup ⑥ se script dobara lagayein (' + extra.length + ')'); }
      mf.source = JSON.stringify(nj, null, 2);
    }
    var J = function (m, url, body) { return UrlFetchApp.fetch(url, { method: m, contentType: 'application/json', headers: H, payload: JSON.stringify(body), muteHttpExceptions: true }); };
    var pu = J('put', API + '/content', { files: files });
    if (pu.getResponseCode() !== 200) throw Error(apiErr(pu, 'code likhna'));
    var vr = J('post', API + '/versions', { description: 'v' + nv + ' khud (Blue Khata)' });
    if (vr.getResponseCode() !== 200) throw Error(apiErr(vr, 'version'));
    var vn = JSON.parse(vr.getContentText()).versionNumber;
    var dl = UrlFetchApp.fetch(API + '/deployments', { headers: H, muteHttpExceptions: true });
    if (dl.getResponseCode() !== 200) throw Error(apiErr(dl, 'deploy list'));
    var deps = (JSON.parse(dl.getContentText()).deployments || []).filter(function (d) {
      return d.deploymentConfig && d.deploymentConfig.versionNumber && (d.entryPoints || []).some(function (e) { return e.entryPointType === 'WEB_APP'; });
    }), n = 0;
    deps.forEach(function (d) {
      var x = J('put', API + '/deployments/' + d.deploymentId, { deploymentConfig: { scriptId: id, versionNumber: vn, manifestFileName: 'appsscript', description: 'v' + nv + ' khud' } });
      if (x.getResponseCode() === 200) n++; else console.log('deploy: ' + apiErr(x, 'deploy'));
    });
    st.ok = 1; st.v = nv; st.m = '✅ v' + VER + ' → v' + nv + (deps.length ? ' · web app ' + n + '/' + deps.length : ' · web app abhi nahi bana');
    return st;
  } catch (e) { st.ok = 0; st.m = String(e && e.message || e).slice(0, 240); return st; }
  finally { try { P.setProperty('UPD', JSON.stringify(st)); } catch (e) {} lock.releaseLock(); console.log('🔄 ' + JSON.stringify(st)); }
}

// ---------- 📲 Blue Khata app (🎙 Meri baatein) — khufia chaabi se sirf NAYA note ----------
function txt(x) { return Array.isArray(x) ? x.map(function (y) { return String(y == null ? '' : y); }).filter(String).join('\n') : (x == null ? '' : (typeof x === 'object' ? JSON.stringify(x) : String(x))); }
function bk(id, o, quiet) {
  if (!BK_KEY || /^__/.test(BK_KEY)) return 0;
  var f = { k: { stringValue: BK_KEY }, v: { stringValue: VER } };
  Object.keys(o).forEach(function (k) {
    var v = o[k];
    if (k !== 'ks' && (Array.isArray(v) || (v && typeof v === 'object'))) v = txt(v);   // v1.6: rule sirf 'ks' list leta hai
    if (typeof v === 'number' && !isFinite(v)) v = 0;
    if (Array.isArray(v)) f[k] = { arrayValue: { values: v.slice(0, 20).map(function (s) { return { stringValue: String(s).slice(0, 300) }; }) } };
    else if (typeof v === 'boolean') f[k] = { booleanValue: v };
    else if (typeof v === 'number') f[k] = k === 'at' ? { integerValue: String(Math.round(v)) } : { doubleValue: v };
    else f[k] = { stringValue: String(v == null ? '' : v).slice(0, k === 'sum' ? 3900 : 1500) };
  });
  var r = UrlFetchApp.fetch(BK_URL + '&documentId=' + encodeURIComponent(String(id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120)), { method: 'post', contentType: 'application/json', payload: JSON.stringify({ fields: f }), muteHttpExceptions: true });
  var c = r.getResponseCode();
  if (c !== 200 && c !== 409 && !quiet) console.log('Blue Khata mein nahi gaya (' + c + ') [' + Object.keys(f).map(function (k) { return k + ':' + String(Object.keys(f[k])[0]).replace('Value', ''); }).join(' ') + ']: ' + r.getContentText().slice(0, 160));
  return c;
}
// v1.6: Sheet ki aakhri 2 din ki baatein app ko dobara (jo pehle ja chuki = Google mana kar deta hai, kuch nahi badalta)
function resend(sh) {
  var last = sh.getLastRow(); if (last < 2) return;
  var n = Math.min(last - 1, 300), rows = sh.getRange(2, 1, n, HEAD.length).getDisplayValues(), lim = Date.now() - 2 * 864e5, ok = 0, all = 0, cs = {};
  rows.forEach(function (r) {
    var id = String(r[11] || ''); if (!id) return;
    try {
      var file = DriveApp.getFileById(id), kind = /call/i.test(r[10]) ? 'call' : 'mic', m = meta(file.getName(), kind, file.getDateCreated());
      if (m.at.getTime() < lim) return;
      all++;
      var kh = /^\(khamosh/.test(r[4]), when = Utilities.formatDate(m.at, TZ, 'd MMM HH-mm'), ext = (file.getName().match(/\.[a-z0-9]+$/i) || [''])[0];
      var nn = (kind === 'call' ? ('Call - ' + (r[3] || 'number') + ' - ' + when) : ((r[2] || 'Bahar') + ' - ' + when)).replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + ext;
      var c = bk(id, { at: m.at.getTime(), day: Utilities.formatDate(m.at, TZ, 'yyyy-MM-dd'), tm: Utilities.formatDate(m.at, TZ, 'HH:mm'), pl: kind === 'call' ? '' : r[2], lat: m.lat, lng: m.lng, src: kind,
        who: r[3], tt: kh ? '' : r[4], sum: r[5], wd: r[6], ks: String(r[7] || '').split('\n').map(function (x) { return x.replace(/^☐\s*/, '').trim(); }).filter(String),
        au: file.getUrl(), mp: m.lat ? 'https://maps.google.com/?q=' + m.lat + ',' + m.lng : '', kh: kh, fn: nn }, true);
      if (c === 200) ok++; cs[c] = (cs[c] || 0) + 1;
    } catch (e) { }
  });
  console.log('↻ app mein dobara: ' + ok + ' nayi / ' + all + ' ' + JSON.stringify(cs));
}

// ---------- 🌙 raat: din ka khulasa ----------
function raat() {   // v1.7: 'txt' naam ki takrar se gir raha tha (TypeError) — ab dayKh; Ghar ka alag khulasa
  var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  try { dayKh(today, false); } catch (e) { console.log('raat: ' + e); }
  try { dayKh(today, true); } catch (e) { console.log('raat ghar: ' + e); }
}
function mins(s) { var m = String(s || '').match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; }
function dayKh(day, gh) {   // gh = sirf Ghar ki baatein (app mein tale ke andar) · warna Ghar ke ilawa sab
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: 0, e: 'din ghalat' };
  var ss = book(), sh = ss.getSheetByName('Baatein'), last = sh.getLastRow();
  if (last < 2) return { ok: 0, e: 'koi baat nahi' };
  var st = Math.max(2, last - 5999);   // v1.7.3: nayi qataren ab NEECHE — aakhri 6000 parho
  var rows = sh.getRange(st, 1, last - st + 1, 8).getDisplayValues().filter(function (r) {
    return r[0] === day && r[4] && r[4].indexOf('(khamosh') !== 0 && (/^ghar$/i.test(String(r[2]).trim()) === !!gh);
  });
  if (!rows.length) return { ok: 0, e: gh ? 'is din Ghar ki koi baat nahi' : 'is din koi baat nahi' };
  rows.sort(function (a, b) { return mins(a[1]) - mins(b[1]); });
  var lines = rows.map(function (r) { return r[1] + ' · ' + (r[2] || '-') + ' · ' + (r[3] || '') + ' — ' + r[4] + ': ' + r[5] + (r[6] ? ' | ' + r[6] : '') + (r[7] ? ' | ' + r[7] : ''); }).join('\n').slice(0, 30000);
  var ai = ask([{ text: 'Neeche ' + day + ' ki recordings ke notes hain (dukandar Samiullah, Noor Traders)' + (gh ? ' — sirf GHAR ki baatein' : '') + '. Din ka KHULASA do — Roman Urdu (Latin harf) mein, Urdu / Hindi script nahi. Apni taraf se kuch mat jodo. SIRF JSON: {"khulasa": "5-10 lines — kya kya hua, kis se kya tay hua", "kaam": ["aage karne wale kaam"]}\n\n' + lines }]);
  var ks = [].concat(ai.kaam || []).map(String).filter(String), sum = txt(ai.khulasa);
  ss.getSheetByName('Khulasa').insertRowAfter(1);
  ss.getSheetByName('Khulasa').getRange(2, 1, 1, 3).setValues([[day + (gh ? ' (Ghar)' : ''), sum || '', ks.map(function (k) { return '☐ ' + k; }).join('\n')]]).setWrap(true).setVerticalAlignment('top');
  var at = Date.now(), c = bk('day-' + day + (gh ? '-gh' : '') + '-' + at, { at: at, day: day, tm: Utilities.formatDate(new Date(), TZ, 'HH:mm'), pl: gh ? 'Ghar' : '', lat: 0, lng: 0, src: 'day', who: '', tt: gh ? 'Ghar ka khulasa' : 'Din ka khulasa', sum: sum || '', wd: '', ks: ks, au: '', mp: '', kh: false, fn: '' });
  return { ok: c === 200 ? 1 : 0, n: rows.length, c: c, e: c === 200 ? '' : 'app mein nahi gaya (' + c + ')' };
}
`;
export const gasCode = ({ key, url, gem }) => GAS.replace('__BK_KEY__', String(key || '')).replace('__BK_URL__', String(url || '')).replace('__GEMINI_KEY__', String(gem || '').replace(/[^A-Za-z0-9_.\-]/g, ''));   // v2.413.0: '.' bhi (Google ki nayi 'AQ.' key)
export const GAS_VER = '2.0';
// v1.2: appsscript.json (ek dafa haath se) — GAS ke andar ke MANIFEST se
export const gasManifest = () => ((GAS.match(/\/\* MANIFEST([\s\S]*?)MANIFEST \*\//) || [])[1] || '').trim();
