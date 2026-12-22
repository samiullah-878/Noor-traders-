// =========================================================
//  v1.4 (2026-10-25): ⚖️ app v2.116.0 "sirf hisaab" transfer note (maal pehle se wahan) aur cancel note — "check nahi hue" ginti mein NAHI.
//  v1.3 (2026-10-21): ⏰ SUBAH KI "KHATAM HONE WALA MAAL" KHABAR BAND (malik: "ab is ki zaroorat nahi — app par awe load"; app v2.106.0 ne
//     Reminder screen se ⏰ / 🛒 order hata diye, mangwana = Rack bharo → 🛒 Mangwao). Na subah ka SQL hisaab, na push, na raat ki report mein
//     alert card. Sirf 🌙 raat ki report. (Test ke liye haath se: node raat-report.js --alert ab bhi chalta hai.)
//  raat-report.js  v1.0 (2026-10-11) — 🌙 RAAT KI REPORT + ⏰ MAAL KHATAM HONE SE PEHLE KHABAR (Server PC)
//  Malik: "dukan mere baghair chale" — har raat ek report aur har subah khatam hone wale maal ki khabar, phone par (FCM).
//  1) 🌙 Raat (default 22:30): aaj ka POS hisaab — sale (cash / udhaar / cancel / wapsi), andaza NAFA (POS COGS, warna
//     khareed rate se), GHAATE wale bill (khareed se kam par bika — kis PC / kis ne), 🏷 WHOLESALE bills (retail ke muqable
//     farq, ⚠️ shak = zyada lines CHHOTI tadad (< wsSmall pcs), counter par wholesale rate), purchase (mehngay items),
//     stock ki maaliyat (har godam, kal se farq), khata (udhaar diya / wasooli / akhrajat / cash farq — app ke daily() jaisa),
//     transfer note jo check nahi hue, stock ginti ka farq, aur ⏰ khatam hone wala maal.
//     -> blueAccess/report-<YYYY-MM-DD> (62 din) + push "🌙 Aaj ki report" (link ?report=<din>).
//  2) ⏰ Subah (default 09:00): har item ka kul stock (sab godam) ÷ roz ki bikri (30 / 90 din) = kitne din baqi.
//     <= alertRed din (3) laal, <= alertYellow (7) peela; mangwana = 3 hafte ka andaza (carton mein); pichla supplier +
//     POS mein us ka phone. Band (chhupaye) items aur "our factory" nahi. -> blueAccess/stockAlert + push (laal hon to).
//  Setting: blueAccess/reportConfig {reportOn, reportTime, alertOn, alertTime, alertRed, alertYellow, wsNames[], wsSmall,
//     reportNow, alertNow} — app Settings se (malik). SQL mein KUCH NAHI likhta — sirf SELECT. Yahan AI nahi.
//  Chalana: report-auto.bat (loop). Test: node raat-report.js --report [YYYY-MM-DD] | --alert   (bana kar Firestore mein + push)
// =========================================================
const fs = require('fs');
const os = require('os');
const net = require('net');
const path = require('path');

// v3.8 (22 Dec 2026, malik: 'jo daily ka SMS aata hai wo band karo — larkon ki hazri wala, reports wala'): reportConfig.rz — 1 = roz khud bhejo, na ho = BAND (default).
//   Band = roz ki Daily / Larka / Profit / Hazri / Udhaar / har-ghante ki tasveer / phone notification KHUD nahi; 'reports', 'hazri', 'Abhi bhejo' pehle jaise. App ke andar wali report waise hi banti hai (chup).
const rzOn = c => !!c && (c.rz === 1 || c.rz === true);
const VER = '3.9';   // v3.9 (22 Dec): mandi-wa v1.2 — 📈 mandi ki khabar khud NAHI (rz 1 = phir), 'reports' -> 10 par
const VER_37 = '3.7';   // 2026-12-20 (v3.7, malik: 'mandi ki khabar WhatsApp par · din mein do dafa'): 📈 mandi-wa.js — Claude ki scheduled report (C:\\khata-sync\\mandi\\out) SIRF malik ko waOut rp-mk-* (mandi-wa v1.1: .txt bhi) · AI yahan nahi
const VER_36 = '3.6';   // 2026-12-19 (v3.6, malik: 'larka-wise mein wholesale ki sale add nahi honi chahiye' + 'Bana do'): 👦 Larka-wise — 'whole sale' party ke bill larkon ki Sale / Bill / KUL se bahar, KUL ke neeche alag line 'Wholesale (alag)' (`larkaWs`); godam ka minus pehle jaisa · sirf SELECT · AI nahi
const VER_35 = '3.5';   // 2026-12-16 (v3.5, malik: 'khata ma profit wala ma stock fraq ki total raqam bi Kam honi chahie'): 💰 Profit khata — har din POS ke 'stock fraq' khate ke bill (Sale = kami, Return = zyada; post-farq khareed rate par banata hai) profitBook.d.<din> {f (paisa, + = nuqsan), fk, fz, fn} · ek dafa sab 62 din dobara · sirf SELECT · AI nahi
const VER_34 = '3.4';   // 2026-12-15 (v3.4): ↩ bill ke andar wapsi — counter bill mein wapas aaye maal (dbo.SaleReturn.SaleID = bill) ki khareed nafa mein wapas (pehle sirf bill kam hota tha = jhoota ghaata) · raat ki report + Profit khata dono · ek dafa sab 62 din dobara · sirf SELECT · AI nahi
const VER_33 = '3.3';   // 2026-12-15 (v3.3): 💰 Profit khata — POS ka apna khareed (SaleDetail.Cost, bill ke waqt) se doosra nafa pp/np + ghaate ki WAJAH + muft (Bonus) ki khareed + sab din ke bills pehle se (ek dafa khud dobara) · sirf SELECT · AI nahi
const VER_32 = '3.2';   // 2026-12-15 (v3.2): 💰 Profit khata BILL-WISE — har bill ka nafa + items blueAccess/pbBills-<din> (roz 7 bje 3 din + app ke maangne par reportConfig.pbReq) · '🔄 Sab din dobara' (reportConfig.pbAll, haal profitBook.rd) · sirf SELECT · AI nahi
const VER_31 = '3.1';   // 2026-12-14 (v3.1): 💰 Profit khata (app v2.510.0) — roz 7 bje tak ka nafa blueAccess/profitBook (paisa, din = kal 7 bje se aaj 7 bje), pichhle 62 din khud bhare, sirf SELECT · AI nahi
const VER_30 = '3.0';   // 2026-12-09 (v3.0): 🤖 shaam ki Daily Sale report mein 'WhatsApp AI' hissa (malik ke number par aaj kitni parchi / shikayat / paisa / haal · baqi shikayatein) — reportConfig.waA, data blueAccess/waAiLog (wa-ai v1.1 st.k) + waAiSk + waAiDone   // 2026-12-09 (v2.9): 📷 ghante wali Daily Sale PDF mein bill / samaan ki tasveerein (us ghante ki nayi; hon to PDF, warna tasveer) + wa-a4.ps1 'Rd' alias ki ghalti theek   // 2026-12-06 (v2.8): 📸 har ghante Daily Sale ke hisaab ki TASVEER malik ke WhatsApp par (hrSend — wa-a4.ps1 -Mode daily; tasveer na bane = PDF; kuch na badla = nahi) · reportConfig hrOn / hrFrom / hrTo, waOnly 'q' = abhi · 2026-12-02 (v2.7): 📄 WhatsApp ki har report PDF mein (pdf-lines — lines wali table) + chhota caption; reply 'print' = poori likhai thermal (pt) · (v2.6): 🧹 Chhoot / Discount khata (app v2.425.0 Khata zero) udhaar report mein NAHI
// (pehle) 2026-11-17 (v2.5): closing cash / farq HATA (malik: 'closing cash ki ab zaroorat nahi') -> Aaj ka change + Galle mein hona
// v1.9 (14 Nov, malik ki screenshot: '✕ Report nahi bani: Invalid column name COGS'): POS ke dbo.Sale mein COGS ka khana HAI HI NAHI — har report isi par girti thi.
//   Ab colOf() pehle sys.columns dekhta hai (asal naam, bari / chhoti likhai); na ho = NULL -> nafa line ke khareed rate se (pehle se bana hisaab).
//   reportDay sirf usi dafa jab usi hukum (rdAt == reportNow) ke saath aaya ho — warna AAJ (Report screen ki purani tareekh atki rehti thi).
//   App ko haal: reportWa.run (PC ne kaam utha liya) / err + errAt (report nahi bani) — app ka '90 s = PC band' jhoota paigham khatam.
// v1.8 (14 Nov, malik ki screenshot: 'reports' -> 2 -> 'ban rahi hai' ke 12 min baad bhi kuch nahi aaya): report banne mein ghalti / atak (chowkidar ne band kiya)
//   = malik ko WhatsApp par wajah (waErr / st.run nishan) — khamosh nahi. Report ka hisaab nahi badla.
// v1.7 (14 Nov, malik: 'hazri app ko is app se jor do, larkon ki report WhatsApp par — subah 10, shaam 6, jab maangein'): hazriIn (Hazri app ka server
//   chaabi ke saath likhta hai) -> hzPull (naya rakho, sab mitao, hazri-day.json) -> hzText -> subah cfg.hzTime (10:00) + shaam ki reports ke saath (waH)
//   + reportNow waOnly 'h' (app / WhatsApp 'hazri'). Haal blueAccess/hazriWa {at, d, n, sent}. Hazri app mein kuch nahi likhta. AI nahi.
const VER_OLD = '1.6';   // v1.6 (12 Nov): WhatsApp par 'reports' -> reportConfig.waOnly d | l | p | all (kh-wa v1.3) — sirf wohi report, phir waOnly khali
// v1.5:   // v1.5 (2026-11-11): 📲 malik ke WhatsApp par 3 reports (Daily Sale · Larka-wise · Profit) waOut se — reportConfig waOn / waD / waL / waP, default waqt 18:00; larka + topNafa report mein.
// pichhla:   // v1.4 (2026-10-25): ⚖️ "sirf hisaab" / cancel transfer note "check nahi hue" mein nahi.
// v1.1 (2026-10-11): sachi dhadkan + chowkidar (11-Oct 3 ghante khamosh, report nahi bani) · report waqt guzre to usi din baad mein bhi · default 18:30
const BUSINESS_ID = 'noor-traders';
const LOCK_PORT = 47833;
const DIR = __dirname;
const LINK = 'https://samiullah-878.github.io/Noor-traders-/';
const KEEP_DAYS = 62;
const PC_DEFAULT = {};   // 2026-11-17 (pc-names v1.1): naam = PC ka apna (NT-PRINT se) — insaanon wale naam hata (malik: 'Abdurehman ki bajaye PC ka naam')
const SKIP_RX = /noor\s*trader|our\s*factory|stock\s*['"]?\s*f[ae]?r?a?q/i;
const SF_RX = /stock\s*['"]?\s*f[ae]?r?a?q/i;   // v3.5: POS ka 'stock fraq' khata (ginti ka farq — post-farq.js)   // andar ka lena-dena (bikri / khareed nahi)
const DEF = { hrOn: true, hrFrom: '10:00', hrTo: '21:00', waOn: true, waD: true, waL: true, waP: true, waH: true, waU: true, udTime: '10:00', udDays: 30, hzTime: '10:00', reportOn: true, reportTime: '18:00', alertOn: true, alertTime: '09:00', alertRed: 3, alertYellow: 7, wsNames: ['whole sale'], wsSmall: 3 };

const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
const r3 = v => Math.round((Number(v) || 0) * 1000) / 1000;
const pad2 = n => String(n).padStart(2, '0');
const GD_SALE = `(SELECT s0.SaleID, s0.SaleDate, s0.SupplyManID, s0.PartyID, s0.DocStatusID,
    CASE WHEN CAST(s0.TotalSale AS FLOAT) - ISNULL(g.GA, 0) < 0 THEN 0 ELSE CAST(s0.TotalSale AS FLOAT) - ISNULL(g.GA, 0) END AS TotalSale
  FROM dbo.Sale s0 LEFT JOIN (SELECT d.SaleID,
      SUM(CASE WHEN LOWER(ISNULL(b.BranchName, '')) LIKE '%godam%' THEN CAST(d.Qty AS FLOAT) * CAST(d.Rate AS FLOAT) ELSE 0 END) AS GA,
      SUM(CASE WHEN LOWER(ISNULL(b.BranchName, '')) LIKE '%godam%' THEN 0 ELSE 1 END) AS DN
    FROM dbo.SaleDetail d JOIN dbo.Sale h ON h.SaleID = d.SaleID LEFT JOIN dbo.Branch b ON b.BranchID = ISNULL(NULLIF(d.GBranchID, 0), h.BranchID)
    WHERE h.SaleDate >= @a AND h.SaleDate < @b GROUP BY d.SaleID) g ON g.SaleID = s0.SaleID WHERE ISNULL(g.DN, 1) > 0)`;
const dayOf = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const prevDay = day => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - 1); return dayOf(d); };
const rs = v => 'Rs ' + Math.round(Number(v) || 0).toLocaleString('en-PK');
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// POS ka PurchaseRate kabhi carton ka, kabhi piece ka — jo bechne ke rate ke qareeb ho wohi piece ka (sync-stock jaisa)
function perPiece(v, pack, sale) {
  v = Number(v) || 0; pack = Number(pack) || 0; sale = Number(sale) || 0;
  if (!v || pack <= 1) return v; if (!sale) return v / pack;
  const a = v / pack; return Math.abs(Math.log(a / sale)) < Math.abs(Math.log(v / sale)) ? a : v;
}
// app ka fixCost (pos-stock pieceCost) — value card isi se banta hai, report bhi wahi dikhaye
function pieceCost(cost, pack, rate) {
  cost = Number(cost) || 0; pack = Number(pack) || 0; rate = Number(rate) || 0;
  if (!cost || pack <= 1 || !rate) return cost;
  const gap = v => Math.abs(Math.log(v / rate)), whole = cost * pack;
  return gap(whole) < gap(cost) ? whole : cost;
}
const isWs = (party, names) => { const p = norm(party); return !!p && (names || []).some(n => norm(n) && p.includes(norm(n))); };
// v3.6: larka-wise ke SQL jawab (N larka, W 1 = 'whole sale' party, C bill, T raqam) -> larkon ki list (wholesale ke BAGHAIR, bari sale pehle) + wholesale ka alag jor
const larkaSplit = rows => { const larka = [], ws = { c: 0, t: 0 };
  for (const x of rows || []) { const n = String(x.N || '').trim().slice(0, 30), c = Number(x.C) || 0, t = Number(x.T) || 0; if (Number(x.W)) { ws.c += c; ws.t += t; } else if (n) larka.push({ n, c, t: r2(t) }); }
  larka.sort((a, b) => b.t - a.t || a.n.localeCompare(b.n)); return { larka: larka.slice(0, 40), larkaWs: ws.c ? { c: ws.c, t: r2(ws.t) } : null }; };
const phone92 = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(2); if (d.startsWith('03') && d.length === 11) d = '92' + d.slice(1); else if (d.startsWith('3') && d.length === 10) d = '92' + d; return /^923\d{9}$/.test(d) ? d : ''; };
// app ke model.daily jaisa (cash ka farq)
function dailyOf(day, rows) {
  const entries = rows.filter(r => r.type === 'entry' && !r.deleted && r.date === day);
  const closes = rows.filter(r => r.type === 'closing' && !r.deleted);
  const prev = closes.find(c => c.date === prevDay(day)), close = closes.find(c => c.date === day) || {};
  const t = { sale: 0, collection: 0, expense: 0, payment: 0, credit: 0, borrow: 0 };
  for (const e of entries) {
    const a = Number(e.amount) || 0;
    if (e.kind === 'credit') t.credit += a; if (e.kind === 'borrow') t.borrow += a;
    if (['collection', 'payment', 'expense'].includes(e.kind) && e.dailyIncluded === false) continue;   // v1.3: kharcha bhi
    if (e.kind === 'purchaseCash') t.expense += a; else if (e.kind in { sale: 1, collection: 1, expense: 1, payment: 1 }) t[e.kind] += a;
  }
  const opening = prev?.change ?? close.opening ?? 0;
  return { ...t, opening, cash: close.cash ?? 0, change: close.change ?? 0, closed: close.change != null && close.cash != null,
    difference: t.sale + t.collection + opening - t.expense - t.payment - (close.change || 0) - (close.cash || 0) };   // paisa
}

function makeReporter({ getPool, sql, biz, log = () => {}, pcNames = () => PC_DEFAULT, send = null, now = () => new Date(), onBeat = null }) {
  const access = biz.collection('blueAccess');
  const colCache = new Map();
  async function colOf(p, table, col) {
    const k = table + '.' + col, c = colCache.get(k);
    if (c && Date.now() - c.at < 6 * 3600e3) return c.n;
    let n = '';
    try { const r = (await p.request().input('t', sql.NVarChar(200), table).input('c', sql.NVarChar(200), col).query('SELECT TOP 1 name FROM sys.columns WHERE object_id = OBJECT_ID(@t) AND UPPER(name) = UPPER(@c)')).recordset; n = r && r[0] ? String(r[0].name || '') : ''; colCache.set(k, { n, at: Date.now() }); } catch (e) { log('khana jaanch (' + k + '): ' + e.message); }
    return n;
  }
  async function cfgGet() { try { const d = await access.doc('reportConfig').get(); return { ...DEF, ...(d.exists ? d.data() || {} : {}) }; } catch { return { ...DEF }; } }
  async function branchNames(p) { try { const r = (await p.request().query('SELECT BranchID, BranchName FROM dbo.Branch')).recordset; const m = {}; r.forEach(x => { m[x.BranchID] = String(x.BranchName || '').trim(); }); return m; } catch { return {}; } }
  async function pushOwner(title, body, tag, link) {
    if (send) return send({ title, body, tag, link });
    const tk = await biz.collection('pushTokens').get();
    const tokens = tk.docs.map(d => d.data()).filter(x => x.token && (x.role === 'owner' || x.role === 'malik')).map(x => x.token);
    if (!tokens.length) { log('push: malik ka koi token nahi (app mein notification ON karein)'); return { successCount: 0 }; }
    const { getMessaging } = require('firebase-admin/messaging');
    return getMessaging().sendEachForMulticast({ tokens, data: { title, body, tag, link }, webpush: { headers: { Urgency: 'high' } } });
  }

  // ---------- ⏰ maal khatam hone wala ----------
  async function buildAlert(cfg) {
    cfg = cfg || await cfgGet();
    const p = await getPool();
    const red = Math.max(1, Number(cfg.alertRed) || 3), yellow = Math.max(red, Number(cfg.alertYellow) || 7);
    const stock = (await p.request().query(`SELECT i.ItemID, i.ItemName, ISNULL(i.PackQty,0) AS Pack, i.PackQtyName, i.QtyName, SUM(ISNULL(r.CurrStock,0)) AS S
      FROM dbo.Items i JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID GROUP BY i.ItemID, i.ItemName, i.PackQty, i.PackQtyName, i.QtyName`)).recordset;
    const sales = (await p.request().query(`SELECT d.ItemID, SUM(CASE WHEN s.SaleDate >= DATEADD(day, -30, GETDATE()) THEN d.Qty ELSE 0 END) AS S30, SUM(d.Qty) AS S90
      FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID
      WHERE s.SaleDate >= DATEADD(day, -90, GETDATE()) AND ISNULL(s.DocStatusID, 0) <> 3
      AND ISNULL(pt.PartyName, '') NOT LIKE '%noor%trader%' AND ISNULL(pt.PartyName, '') NOT LIKE '%our factory%' AND ISNULL(pt.PartyName, '') NOT LIKE '%stock%f%q%'
      GROUP BY d.ItemID`)).recordset;
    const last = (await p.request().query(`SELECT x.ItemID, x.Qty, x.Rate, x.PurchaseDate, x.PartyName, x.Phone FROM (
      SELECT d.ItemID, d.Qty, d.Rate, p.PurchaseDate, pt.PartyName, pt.Phone1 AS Phone, ROW_NUMBER() OVER (PARTITION BY d.ItemID ORDER BY p.PurchaseDate DESC, p.PurchaseID DESC) AS rn
      FROM dbo.PurchaseDetail d JOIN dbo.Purchase p ON p.PurchaseID = d.PurchaseID LEFT JOIN dbo.Party pt ON pt.PartyID = p.PartyID
      WHERE p.PurchaseDate >= DATEADD(day, -365, GETDATE()) AND ISNULL(p.DocStatusID, 0) <> 3 AND ISNULL(pt.PartyName, '') NOT LIKE '%noor%trader%') x WHERE x.rn = 1`)).recordset;
    let hidden = {}; try { const h = await biz.collection('stockCount').doc('_hidden').get(); hidden = (h.exists && h.data()?.items) || {}; } catch {}   // v1.2 (2026-10-11): chhupe items stockCount/_hidden mein hain (pehle ghalti se posStock dekhta tha)
    const sBy = new Map(sales.map(s => [Number(s.ItemID), s])), lBy = new Map(last.map(l => [Number(l.ItemID), l]));
    const items = [];
    for (const it of stock) {
      const id = Number(it.ItemID); if (hidden[String(id)]) continue;
      const s = sBy.get(id); if (!s || !(Number(s.S30) > 0)) continue;   // 30 din mein bika hi nahi = khabar nahi
      const daily = Math.max((Number(s.S30) || 0) / 30, (Number(s.S90) || 0) / 90 * 0.9); if (!(daily > 0)) continue;
      const have = Math.max(0, Number(it.S) || 0), left = have / daily; if (left > yellow) continue;
      const l = lBy.get(id), party = String(l?.PartyName || '').trim();
      if (/our\s*factory/i.test(party)) continue;
      const pk = Number(it.Pack) || 0, unitPk = pk > 1 ? pk : 1, needPcs = Math.max(daily * 21 - have, unitPk);
      items.push({ i: id, n: String(it.ItemName || '').trim().slice(0, 60), u: pk > 1 ? String(it.PackQtyName || 'Ctn').trim() : String(it.QtyName || 'Pcs').trim(), pk,
        have: r2(have / unitPk), daily: r2(daily / unitPk), left: Math.round(left * 10) / 10, need: Math.max(1, Math.ceil(needPcs / unitPk)), lvl: left <= red ? 'red' : 'yellow',
        party: party.slice(0, 60), phone: phone92(l?.Phone), lr: l ? r2((Number(l.Rate) || 0) * unitPk) : 0, lq: l ? r2((Number(l.Qty) || 0) / unitPk) : 0, ld: l?.PurchaseDate ? dayOf(new Date(l.PurchaseDate)) : '' });
    }
    items.sort((a, b) => a.left - b.left || a.n.localeCompare(b.n));
    const top = items.slice(0, 150);
    return { at: Date.now(), day: dayOf(now()), red, yellow, redN: items.filter(x => x.lvl === 'red').length, yellowN: items.filter(x => x.lvl === 'yellow').length, items: top };
  }

  // ---------- 🌙 raat ki report ----------
  async function buildReport(day, cfg, alert) {
    cfg = cfg || await cfgGet();
    const p = await getPool(), names = await branchNames(p);
    const d0 = new Date(day + 'T00:00:00'), d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
    const wsNames = Array.isArray(cfg.wsNames) && cfg.wsNames.length ? cfg.wsNames : DEF.wsNames, small = Math.max(1, Number(cfg.wsSmall) || 3);
    const pcN = pcNames();
    // --- sale ---
    const cg = await colOf(p, 'dbo.Sale', 'COGS'), cogsSel = cg ? 's.[' + cg.replace(/]/g, ']]') + '] AS COGS' : 'CAST(NULL AS FLOAT) AS COGS';   // v1.9: POS mein COGS nahi = andaza (line x khareed)
    const bills = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`SELECT s.SaleID, s.SaleNo, s.SaleDate, s.TotalSale, s.CashReceived, s.IsCreditSale, s.DocStatusID, ${cogsSel}, s.Description, s.SystemNotes, pt.PartyName
      FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID WHERE s.SaleDate >= @a AND s.SaleDate < @b`)).recordset;
    const lines = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`SELECT d.SaleID, d.ItemID, d.Qty, d.Rate, i.ItemName, ISNULL(i.PackQty,0) AS Pack,
      ISNULL(NULLIF(r.SaleRate,0), i.SaleRate) AS SR, ISNULL(NULLIF(r.SaleRate2,0), i.SaleRate2) AS SR2, ISNULL(NULLIF(r.SaleRate3,0), i.SaleRate3) AS SR3, ISNULL(NULLIF(r.SaleRateSize,0), i.SaleRateSize) AS SRS,
      ISNULL(NULLIF(r.PurchaseRate,0), i.PurchaseRate) AS PR
      FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID JOIN dbo.Items i ON i.ItemID = d.ItemID LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = d.ItemID AND r.BranchID = 1
      WHERE s.SaleDate >= @a AND s.SaleDate < @b`)).recordset;
    const lBy = new Map(); for (const l of lines) { const k = Number(l.SaleID); if (!lBy.has(k)) lBy.set(k, []); lBy.get(k).push(l); }
    const RT = await retOf(p, d0, d1);   // v3.4: bill ke andar wapsi ki khareed (Profit khata jaisa)
    const sale = { n: 0, total: 0, cash: 0, credit: 0, creditN: 0, cancelN: 0, returnN: 0, returnRs: 0, profit: 0, cogsBills: 0, rinN: 0, rinRs: 0 };
    const loss = [], wsBills = []; let lossRs = 0;
    const ipf = new Map();
    for (const b of bills) {
      const party = String(b.PartyName || '').trim();
      if (Number(b.DocStatusID) === 3) { sale.cancelN++; continue; }
      if (SKIP_RX.test(party)) continue;
      const total = Number(b.TotalSale) || 0, L = lBy.get(Number(b.SaleID)) || [];
      if (total < 0) { sale.returnN++; sale.returnRs += -total; }
      sale.n++; sale.total += total;
      if (b.IsCreditSale) { sale.creditN++; sale.credit += total - (Number(b.CashReceived) || 0); sale.cash += Number(b.CashReceived) || 0; } else sale.cash += total;
      const sn = String(b.SystemNotes || ''), host = ((sn.match(/at PC:\s*([A-Za-z0-9_.-]+)/i) || [])[1] || '').toUpperCase(), by = ((sn.match(/By:\s*([^\r\n]+?)\s+On:/i) || [])[1] || '').trim();
      const pc = String(pcN[host] || host.replace(/^DESKTOP-/i, '') || 'POS').slice(0, 24), who = /blue khata/i.test(by) ? 'App' : by.slice(0, 20);
      let lineCost = 0, bLoss = 0, gross = 0; const lossLines = [];
      let farq = 0, smallN = 0, wsRateN = 0;
      for (const l of L) {
        const q = Number(l.Qty) || 0, rate = Number(l.Rate) || 0, pk = Number(l.Pack) || 0, sr = Number(l.SR) || 0;
        const cost = pieceCost(perPiece(l.PR, pk, sr), pk, sr);
        lineCost += q * cost; gross += q * rate;
        if (q > 0 && cost > 0) { const inm = String(l.ItemName || '').trim().slice(0, 40); ipf.set(inm, (ipf.get(inm) || 0) + q * (rate - cost)); }
        if (q > 0 && cost > 0 && rate < cost * 0.999) { const ls = (cost - rate) * q; bLoss += ls; lossLines.push({ n: String(l.ItemName || '').trim().slice(0, 40), q: r3(q), rate: r2(rate), cost: r2(cost) }); }
        const full = pk > 1 && Math.abs(q / pk - Math.round(q / pk)) < 1e-6;
        const retail = full ? sr : (Number(l.SR2) || sr), wsr = full ? (Number(l.SR3) || Number(l.SRS) || 0) : (Number(l.SRS) || Number(l.SR3) || 0);
        if (q > 0 && retail > 0 && rate < retail * 0.995) farq += (retail - rate) * q;
        if (q > 0 && q < small) smallN++;
        if (q > 0 && wsr > 0 && rate <= wsr * 1.005 && rate < retail * 0.995) wsRateN++;
      }
      const cogs = Number(b.COGS) || 0;
      const rc = retCut(RT.get(Number(b.SaleID)), gross - total); if (rc) { sale.rinN++; sale.rinRs += rc.R; }
      if (cogs > 0) { sale.profit += total - cogs; sale.cogsBills++; } else sale.profit += total - lineCost + (rc ? rc.c : 0);
      if (bLoss >= 1) { lossRs += bLoss; loss.push({ no: String(b.SaleNo || '').trim(), at: b.SaleDate ? new Date(b.SaleDate).getTime() : 0, party: party.slice(0, 40), pc, by: who, rs: r2(bLoss), items: lossLines.slice(0, 5) }); }
      const named = isWs(party, wsNames), counter = !named && L.length > 0 && wsRateN >= Math.ceil(L.length / 2);
      if (named || counter) {
        const shak = L.length > 0 && smallN >= Math.ceil(L.length / 2);
        wsBills.push({ id: Number(b.SaleID), no: String(b.SaleNo || '').trim(), at: b.SaleDate ? new Date(b.SaleDate).getTime() : 0, party: party.slice(0, 40), pc, by: who, total: r2(total), farq: r2(farq), lines: L.length, small: smallN, shak, counter });
      }
    }
    for (const k of ['total', 'cash', 'credit', 'returnRs', 'profit', 'rinRs']) sale[k] = r2(sale[k]);
    sale.profitPct = sale.total > 0 ? Math.round(sale.profit / sale.total * 1000) / 10 : 0;
    loss.sort((a, b) => b.rs - a.rs);
    wsBills.sort((a, b) => (b.shak - a.shak) || (b.farq - a.farq));
    const ws = { n: wsBills.length, total: r2(wsBills.reduce((s, x) => s + x.total, 0)), farq: r2(wsBills.reduce((s, x) => s + x.farq, 0)),
      shakN: wsBills.filter(x => x.shak).length, shakFarq: r2(wsBills.filter(x => x.shak).reduce((s, x) => s + x.farq, 0)), counterN: wsBills.filter(x => x.counter).length, small, bills: wsBills.slice(0, 40) };
    // --- v1.5: larka-wise + sab se zyada nafe wale items ---
    // v2.1 (15 Nov, malik: 'godam 1 / 2 / 3 se biki items larkon ki sale mein na aayein'): godam ki lines minus (larka-stats v3 wala hi qaida); SQL na chale = purana hisaab
    // v3.6 (19 Dec, malik: 'wholesale ki sale is mein add nahi honi chahiye'): 'whole sale' party ke bill (naam LIKE '%whole%sale%' — app ki Larka Sale screen / larka-stats wala hi qaida) larkon ki Sale / Bill / KUL se BAHAR;
    //   un ka jor alag `larkaWs` {c, t} (larka laga ho ya na ho, godam ki lines wahan bhi minus) — report mein KUL ke neeche 'Wholesale (alag)' line, KUL mein nahi jurta
    let larka = [], larkaWs = null;
    const WS_SQL = `CASE WHEN LOWER(ISNULL(pt.PartyName, '')) LIKE '%whole%sale%' THEN 1 ELSE 0 END`;
    const larkaSql = src => `SELECT ISNULL(m.SupplyManName, '') AS N, ${WS_SQL} AS W, COUNT(*) AS C, SUM(CAST(s.TotalSale AS FLOAT)) AS T
      FROM ${src} s LEFT JOIN dbo.SupplyMan m ON m.SupplyManID = s.SupplyManID LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID
      WHERE s.SaleDate >= @a AND s.SaleDate < @b AND ISNULL(s.DocStatusID, 0) <> 3 AND ISNULL(pt.PartyName, '') NOT LIKE '%noor%trader%'
        AND (m.SupplyManID IS NOT NULL OR ${WS_SQL} = 1)
      GROUP BY ISNULL(m.SupplyManName, ''), ${WS_SQL}`;
    const larkaQ = async src => larkaSplit((await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(larkaSql(src))).recordset);
    try { ({ larka, larkaWs } = await larkaQ(GD_SALE)); } catch (e) { log('larka (godam ke baghair) nahi chala: ' + e.message + ' — purana hisaab'); try { ({ larka, larkaWs } = await larkaQ('dbo.Sale')); } catch (e2) { log('larka nahi parhe: ' + e2.message); } }
    const topNafa = [...ipf].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => ({ n, rs: r2(v) }));
    // --- purchase ---
    const pl = (await p.request().input('a', sql.DateTime, d0).input('b', sql.DateTime, d1).query(`SELECT d.PurchaseID, d.ItemID, d.Qty, d.Rate, i.ItemName, ISNULL(i.PackQty,0) AS Pack,
      (SELECT TOP 1 d2.Rate FROM dbo.PurchaseDetail d2 JOIN dbo.Purchase p2 ON p2.PurchaseID = d2.PurchaseID WHERE d2.ItemID = d.ItemID AND d2.PurchaseID < d.PurchaseID AND ISNULL(p2.DocStatusID,0) <> 3 ORDER BY d2.PurchaseID DESC, d2.PurchaseDetailID DESC) AS Prev
      FROM dbo.PurchaseDetail d JOIN dbo.Purchase p ON p.PurchaseID = d.PurchaseID JOIN dbo.Items i ON i.ItemID = d.ItemID LEFT JOIN dbo.Party pt ON pt.PartyID = p.PartyID
      WHERE p.PurchaseDate >= @a AND p.PurchaseDate < @b AND ISNULL(p.DocStatusID,0) <> 3 AND ISNULL(pt.PartyName,'') NOT LIKE '%noor%trader%'`)).recordset;
    const purchase = { n: new Set(pl.map(x => x.PurchaseID)).size, total: r2(pl.reduce((s, x) => s + (Number(x.Qty) || 0) * (Number(x.Rate) || 0), 0)), mehnga: [] };
    for (const x of pl) { const pr = Number(x.Prev) || 0, nw = Number(x.Rate) || 0, u = Number(x.Pack) > 1 ? Number(x.Pack) : 1; if (pr > 0 && nw > pr * 1.0005) purchase.mehnga.push({ n: String(x.ItemName || '').trim().slice(0, 40), prev: r2(pr * u), now: r2(nw * u) }); }
    purchase.mehngaN = purchase.mehnga.length; purchase.mehnga = purchase.mehnga.slice(0, 10);
    // --- stock ki maaliyat ---
    const sv = (await p.request().query(`SELECT r.BranchID, r.CurrStock, r.PurchaseRate AS BC, i.PurchaseRate AS IPR, ISNULL(i.PackQty,0) AS Pack, ISNULL(NULLIF(r.SaleRate,0), i.SaleRate) AS SR
      FROM dbo.ItemBranchRate r JOIN dbo.Items i ON i.ItemID = r.ItemID WHERE r.CurrStock <> 0`)).recordset;
    const per = {}; let value = 0, negN = 0;
    for (const x of sv) { const q = Number(x.CurrStock) || 0; if (q < -0.0005) { negN++; continue; } if (q <= 0.0005) continue;
      const c0 = Number(x.BC) > 0 ? r2(x.BC) : r2(perPiece(x.IPR, x.Pack, x.SR)), c = pieceCost(c0, x.Pack, x.SR), v = q * c;
      const nm = names[x.BranchID] || ('Branch ' + x.BranchID); per[nm] = (per[nm] || 0) + v; value += v; }
    for (const k of Object.keys(per)) per[k] = Math.round(per[k]);
    let prevValue = null; try { const pr = await access.doc('report-' + prevDay(day)).get(); if (pr.exists) prevValue = Number(pr.data()?.stock?.value) || null; } catch {}
    const stock = { value: Math.round(value), per, prev: prevValue, negN };
    // --- khata (Firestore) ---
    let khata = null;
    try { const ks = await biz.collection('blueKhata').where('date', 'in', [day, prevDay(day)]).get(); const d = dailyOf(day, ks.docs.map(x => ({ ...x.data(), id: x.id })));
      khata = { sale: d.sale, collection: d.collection, expense: d.expense, payment: d.payment, credit: d.credit, borrow: d.borrow, opening: d.opening, change: d.change, cash: d.cash, closed: d.closed, difference: d.difference }; } catch (e) { log('khata nahi parha: ' + e.message); }
    // --- transfer notes ---
    let transfer = null;
    try {
      const ts = await biz.collection('posTransfers').where('at', '>=', d0.getTime() - 864e5).get(), ck = await biz.collection('transferChecks').where('issuedAt', '>=', d0.getTime() - 2 * 864e5).get();
      const done = new Set(ck.docs.map(x => x.id)), farq = ck.docs.map(x => x.data()).filter(x => x.status === 'farq' && (x.issuedAt || 0) >= d0.getTime() && (x.issuedAt || 0) < d1.getTime());
      const today = ts.docs.map(x => ({ ...x.data(), id: x.id })).filter(t => { const at = Number(t.createdOn) || Number(t.at) || 0; return at >= d0.getTime() && at < d1.getTime(); });
      const pend = today.filter(t => !done.has(t.id) && !t.cancelled && !/sirf\s*hisaa?b/i.test(String(t.note || '')));   // v1.4: "sirf hisaab" (stock theek / ginti farq — maal hila nahi) + cancel = check baqi NAHI
      transfer = { n: today.length, pendingN: pend.length, pending: pend.slice(0, 10).map(t => ({ no: String(t.transferNo || t.transferId), at: Number(t.createdOn) || Number(t.at) || 0, from: names[t.from] || String(t.from), to: names[t.to] || String(t.to) })),
        farqN: farq.length, farq: farq.slice(0, 5).map(x => ({ no: String(x.transferNo || ''), note: String(x.note || '').slice(0, 80), by: String(x.byName || '') })) };
    } catch (e) { log('transfer nahi parhe: ' + e.message); }
    // --- stock ginti ---
    let ginti = null;
    try {
      const sc = await biz.collection('stockCount').where('at', '>=', d0.getTime()).get();
      const rows = sc.docs.map(x => x.data()).filter(x => x && x.itemId != null && (x.at || 0) < d1.getTime());
      if (rows.length) {
        const ids = [...new Set(rows.map(x => Number(x.itemId)).filter(Number.isFinite))];
        const cost = new Map(); if (ids.length) (await p.request().query(`SELECT i.ItemID, ISNULL(NULLIF(r.PurchaseRate,0), i.PurchaseRate) AS PR, ISNULL(i.PackQty,0) AS Pack, ISNULL(NULLIF(r.SaleRate,0), i.SaleRate) AS SR FROM dbo.Items i LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = i.ItemID AND r.BranchID = 1 WHERE i.ItemID IN (${ids.slice(0, 900).join(',')})`)).recordset.forEach(x => cost.set(Number(x.ItemID), pieceCost(perPiece(x.PR, x.Pack, x.SR), x.Pack, x.SR)));
        let fN = 0, fRs = 0; for (const x of rows) { const sys = x.sysPos != null && x.sysPosAt === x.at ? Number(x.sysPos) : Number(x.sys) || 0, g = (Number(x.total) || 0) - sys; if (Math.abs(g) > 0.001) { fN++; fRs += g * (cost.get(Number(x.itemId)) || 0); } }
        ginti = { n: rows.length, farqN: fN, farqRs: r2(fRs) };
      }
    } catch (e) { log('ginti nahi parhi: ' + e.message); }
    // --- DHYAN ---
    const flags = [];
    if (loss.length) flags.push(`${loss.length} bill khareed se kam par bike (ghaata ${rs(lossRs)})`);
    if (ws.shakN) flags.push(`${ws.shakN} wholesale bill shak wale (chhoti tadad) · farq ${rs(ws.shakFarq)}`);
    if (ws.counterN) flags.push(`${ws.counterN} bill counter par wholesale rate par`);
    // v2.5: closing cash ka farq / 'abhi nahi gini' flag HATA (malik ne closing band ki)
    if (transfer && transfer.pendingN) flags.push(`${transfer.pendingN} transfer note check nahi hue`);
    if (transfer && transfer.farqN) flags.push(`${transfer.farqN} transfer note mein farq`);
    if (purchase.mehngaN) flags.push(`${purchase.mehngaN} item mehngay khareede`);
    if (ginti && ginti.farqN) flags.push(`Ginti mein ${ginti.farqN} item ka farq (${rs(ginti.farqRs)})`);
    if (alert && alert.redN) flags.push(`${alert.redN} item ${alert.red} din mein khatam`);
    return { day, at: Date.now(), ver: VER, larka, larkaWs, topNafa, sale, loss: loss.slice(0, 8), lossN: loss.length, lossRs: r2(lossRs), ws, purchase, stock, khata, transfer, ginti,
      alert: alert ? { red: alert.red, redN: alert.redN, yellowN: alert.yellowN, top: alert.items.filter(x => x.lvl === 'red').slice(0, 8).map(x => ({ n: x.n, left: x.left })) } : null, flags };
  }

  // ---------- chalana ----------
  const stFile = path.join(DIR, 'report-state.json');
  const readSt = () => { try { return JSON.parse(fs.readFileSync(stFile, 'utf8')) || {}; } catch { return {}; } };
  const saveSt = s => { try { fs.writeFileSync(stFile, JSON.stringify(s)); } catch {} };
  async function runAlert(cfg, why) {
    const a = await buildAlert(cfg);
    await access.doc('stockAlert').set(a);
    log(`⏰ alert (${why}): ${a.redN} laal · ${a.yellowN} peela`);
    if (a.redN) { const t = a.items.filter(x => x.lvl === 'red').slice(0, 4).map(x => `${x.n} (${x.left <= 0 ? 'khatam' : x.left + ' din'})`).join(', ');
      try { const r = await pushOwner(`⏰ ${a.redN} item jald khatam`, t + (a.redN > 4 ? ` +${a.redN - 4}` : '') + ' · tap = order', 'stock-alert', LINK + '?alert=1'); log(`push: ${r?.successCount ?? 0} phone`); } catch (e) { log('push masla: ' + e.message); } }
    return a;
  }
  // v1.7: 👥 HAZRI — Hazri app ke server ka bheja khulasa (hazriIn). rows: n naam, s duty shuru, i aaya, o gaya, l late min, lv chutti, off, b bahar, t ticket.
  const hzFile = path.join(DIR, 'hazri-day.json'); let HZ = null, hzLoaded = false, hzWaAt = 0;
  const hzRead = () => { if (!hzLoaded) { hzLoaded = true; try { HZ = JSON.parse(fs.readFileSync(hzFile, 'utf8')) || null; } catch { HZ = null; } } return HZ; };
  async function hzPull() {
    let snap; try { snap = await biz.collection('hazriIn').limit(40).get(); } catch (e) { log('hazriIn: ' + e.message); return 0; }
    if (snap.empty) return 0;
    let best = null;
    for (const d of snap.docs) { try { const o = JSON.parse(String((d.data() || {}).p || '')); if (o && o.v === 1 && /^\d{4}-\d\d-\d\d$/.test(String(o.d || '')) && Array.isArray(o.rows) && o.rows.length <= 300 && (!best || Number(o.at) > Number(best.at))) best = o; } catch {} }
    for (const d of snap.docs) { try { await d.ref.delete(); } catch {} }
    if (!best) return 0;
    const old = hzRead();
    if (old && Number(old.at) > Number(best.at)) return 0;
    HZ = { ...best, got: Date.now() }; try { fs.writeFileSync(hzFile, JSON.stringify(HZ)); } catch {}
    if (Date.now() - hzWaAt > 5 * 60000) { hzWaAt = Date.now(); try { await access.doc('hazriWa').set({ at: HZ.got, d: HZ.d, n: HZ.rows.length, ver: VER }, { merge: true }); } catch (e) { log('hazriWa: ' + e.message); } }
    return 1;
  }
  const hzMin = v => { const m = String(v ?? '').trim().match(/(\d{1,2})[:.](\d{2})\s*([AaPp])?/); if (!m) return null; let h = Number(m[1]); const ap = (m[3] || '').toUpperCase(); if (ap === 'P' && h < 12) h += 12; if (ap === 'A' && h === 12) h = 0; return h > 23 ? null : h * 60 + Number(m[2]); };
  const hz12 = v => { const n = typeof v === 'number' ? v : hzMin(v); return n == null ? String(v || '') : `${((Math.floor(n / 60) + 11) % 12) + 1}:${pad2(n % 60)} ${n < 720 ? 'am' : 'pm'}`; };
  const hzDur = m => m >= 60 ? `${Math.floor(m / 60)} gh ${m % 60} min` : `${m} min`;
  function hzText(h, t, full) {
    const day = dayOf(t), nowMin = t.getHours() * 60 + t.getMinutes(), dt = t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), hd = `👥 *Hazri — ${dt}* (${hz12(nowMin)} tak)`;
    if (!h) return `${hd}\n⚠️ Hazri app abhi juri nahi.\nBlue Khata → WhatsApp Parchi ⋮ → Reports → "🔗 Hazri app jorein" dabayein.`;
    if (h.d !== day) return `${hd}\n⚠️ Aaj ka hazri data nahi aaya (aakhri: ${h.d}).\nHazri app ka server chup hai — Blue Khata → Reports → "🔗 Hazri app dobara jorein".`;
    if (h.closed) return `${hd}\n🔒 Aaj hazri app mein dukan BAND (chutti) likhi hai.`;
    const R = h.rows || [], came = R.filter(r => r.i), late = came.filter(r => Number(r.l) > 0), onT = came.filter(r => !(Number(r.l) > 0));
    const lv = R.filter(r => !r.i && (r.lv === 'f' || r.off)), rest = R.filter(r => !r.i && !(r.lv === 'f' || r.off));
    const abs = rest.filter(r => { const st = hzMin(r.s); return st == null || nowMin >= st + 30; }), wait = rest.filter(r => !abs.includes(r));
    const L = [hd, `Aaye ${came.length} / ${R.length - lv.length} · Late ${late.length} · Nahi aaye ${abs.length}`];
    if (onT.length) L.push('', `✅ *Waqt par (${onT.length})*`, ...onT.map(r => `• ${r.n} — ${hz12(r.i)}`));
    if (late.length) L.push('', `⏰ *Late (${late.length})*`, ...late.map(r => `• ${r.n} — ${hz12(r.i)} (${hzDur(Number(r.l))} late)`));
    if (abs.length) L.push('', `❌ *Nahi aaye (${abs.length})*`, ...abs.map(r => `• ${r.n}` + (r.lv === 'h' ? ' (aadhi chutti)' : '')));
    if (wait.length) L.push('', `⏳ *Duty abhi shuru nahi (${wait.length})*`, wait.map(r => r.n).join(', '));
    if (lv.length) L.push('', `🌴 *Chutti / off (${lv.length})*`, lv.map(r => r.n + (r.off && r.lv !== 'f' ? ' (off)' : '')).join(', '));
    const outNow = R.filter(r => (r.b || []).some(b => Number(b[2]) < 0));
    if (!full && outNow.length) L.push('', `🚶 *Abhi bahar (${outNow.length})*`, ...outNow.map(r => { const b = r.b.find(x => Number(x[2]) < 0); return `• ${r.n} — ${b[3] || 'bahar'} ${hz12(b[1])} se`; }));
    if (full) {
      const outs = R.filter(r => (r.b || []).length);
      if (outs.length) L.push('', `🚶 *Bahar gaye (${outs.length})*`, ...outs.map(r => `• ${r.n}: ` + r.b.map(b => `${b[3] || (b[0] === 'k' ? 'Khana' : 'bahar')} ${hz12(b[1])} (${Number(b[2]) < 0 ? 'ABHI BAHAR' : hzDur(Number(b[2]))})`).join(' · ')));
      const tk = R.filter(r => Number(r.t) > 0);
      if (tk.length) L.push('', `🎫 *Bina bataye gaye (ticket)*`, ...tk.map(r => `• ${r.n} × ${r.t}`));
      const done = came.filter(r => r.o), on = came.filter(r => !r.o);
      if (done.length) L.push('', `🏁 *Check-out (${done.length})*`, ...done.map(r => `• ${r.n} — ${hz12(r.o)}`));
      if (on.length) L.push('', `🟢 *Abhi duty par / check-out baqi (${on.length})*`, on.map(r => r.n).join(', '));
    }
    const age = Math.round((Date.now() - Number(h.at || 0)) / 60000);
    if (age > 40) L.push('', `⚠️ Yeh data ${hzDur(age)} purana hai (hazri app ka server chup).`);
    return L.join('\n');
  }
  // v2.7: 📄 hazri ki PDF — har larka ek qatar (Haal · Waqt · Tafseel). Data na ho / din purana / band = null (sirf likhai)
  function hzSpec(h, t, full) {
    const day = dayOf(t), nowMin = t.getHours() * 60 + t.getMinutes();
    if (!h || h.d !== day || h.closed) return null;
    const R = h.rows || [], rows = [], bold = new Set();
    const outT = r => (r.b || []).map(b => `${b[3] || (b[0] === 'k' ? 'Khana' : 'bahar')} ${hz12(b[1])} (${Number(b[2]) < 0 ? 'ABHI BAHAR' : hzDur(Number(b[2]))})`).join(', ');
    const add = (r, haal, waqt, taf, b) => { if (b) bold.add(rows.length); rows.push([String(rows.length + 1), r.n, haal, waqt, taf]); };
    const came = R.filter(r => r.i), lv = R.filter(r => !r.i && (r.lv === 'f' || r.off)), rest = R.filter(r => !r.i && !(r.lv === 'f' || r.off));
    for (const r of came) { const late = Number(r.l) > 0, xt = [late ? hzDur(Number(r.l)) + ' late' : '', r.o ? 'gaya ' + hz12(r.o) : full ? 'duty par' : '', (full || (r.b || []).some(b => Number(b[2]) < 0)) ? outT(r) : '', Number(r.t) > 0 ? `ticket x ${r.t}` : ''].filter(Boolean).join(' - ');
      add(r, late ? 'LATE' : 'Waqt par', hz12(r.i), xt, late); }
    for (const r of rest) { const st = hzMin(r.s), abs = st == null || nowMin >= st + 30; add(r, abs ? 'NAHI AAYA' : 'Duty baqi', abs ? '' : hz12(r.s), r.lv === 'h' ? 'aadhi chutti' : '', abs); }
    for (const r of lv) add(r, 'Chutti / off', '', r.off && r.lv !== 'f' ? 'off' : '', false);
    const late = came.filter(r => Number(r.l) > 0).length, absN = rest.filter(r => { const st = hzMin(r.s); return st == null || nowMin >= st + 30; }).length;
    return { sum: `Aaye ${came.length} / ${R.length - lv.length} · Late ${late} · Nahi aaye ${absN}`, fn: `Hazri-${day}.pdf`,
      spec: { title: 'NOOR TRADERS - HAZRI', sub: [`${dLong(day)}   -   ${hz12(nowMin)} tak`, `Aaye ${came.length} / ${R.length - lv.length}   -   Late ${late}   -   Nahi aaye ${absN}   -   Chutti ${lv.length}`],
        blocks: [{ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Naam', w: 20 }, { h: 'Haal', w: 12 }, { h: 'Waqt', w: 8 }, { h: 'Tafseel', w: 30 }], rows, bold }],
        foot: ['Moti line = late / nahi aaya'] } };
  }
  function hzFields(t, full) {
    const txt = hzText(hzRead(), t, full), sp = hzSpec(hzRead(), t, full);
    if (!sp) return { txt };
    const dt = t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return rpFields(txt, { cap: rpCap(`👥 *Hazri — ${dt}* (${hz12(t.getHours() * 60 + t.getMinutes())} tak)`, sp.sum), spec: sp.spec, fn: sp.fn });
  }
  let WA_FOR = '';   // v2.1: 'reports' menu kisi jure number ne maanga = report usi ko (nafa kabhi nahi)
  async function waMb() { try { const w = await access.doc('waParchi').get(), pt = w.exists ? (w.data() || {}).prTo : null; return String((Array.isArray(pt) && pt[0]) || '').replace(/\D/g, ''); } catch { return ''; } }
  async function waTo() { if (WA_FOR) return WA_FOR; let to = ''; try { const w = await access.doc('waParchi').get(), pf = w.exists ? (w.data() || {}).prFrom : null; to = String((Array.isArray(pf) && pf[0]) || ''); } catch {} return String(to || '03450412515').replace(/\D/g, ''); }
  async function waErr(txt) { try { const id = `rp-err-${Date.now().toString(36)}`; await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to: await waTo(), nm: 'Malik', kind: 'rem', eid: id, txt: String(txt).slice(0, 600) }); } catch (e) { log('waErr: ' + e.message); } }
  // ---------- 📄 v2.7 (2 Dec, malik: "WhatsApp par jitni bhi reports hain wo sab PDF mein · lines ke saath — oper wali item se neeche wali na parh lein"):
  //   har report = PDF (pdf-lines.js table: har qatar ke neeche lakeer) + chhota caption · reply 'print' = poori likhai thermal (waOut pt) ·
  //   PDF na bane = purani likhai (report kabhi na ruke). Alarm / ghalti ke paigham likhai hi. AI nahi.
  let PL = null; try { PL = require('./pdf-lines.js'); } catch (e) { log('pdf-lines.js nahi mili — reports likhai mein: ' + e.message); }
  const rpCap = (...ls) => [...ls.filter(x => x != null && x !== ''), '📄 Poori report PDF mein · is par reply mein *print* = thermal'].join('\n');
  function rpFields(txt, x) {   // x = {cap, spec, fn} -> waOut khane
    if (!x || !PL || !x.spec) return { txt };
    try { return { txt: x.cap, pt: txt, doc: PL.make(x.spec), fn: x.fn }; } catch (e) { log('report PDF nahi bani: ' + e.message); return { txt }; }
  }
  const dLong = d => { const x = new Date(String(d) + 'T12:00:00'); return `${pad2(x.getDate())}-${pad2(x.getMonth() + 1)}-${x.getFullYear()} (${x.toLocaleString('en-US', { weekday: 'short' })})`; };
  const KV = [{ h: 'Cheez', w: 24 }, { h: 'Raqam', w: 18, r: 1 }];
  // ---------- 🧾 v2.0: UDHAAR REPORT (malik 15 Nov 2026: "un ka paigham hamein WhatsApp par aana chahiye rozana subah · 1 month se koi wasooli nahi aati") ----------
  //   Roz subah (udTime, default 10:00 — PC der se on ho to usi din jab bhi) malik ko: jin khaton se LENA hai aur udDays (30) din se wasooli nahi aayi.
  //   Baqaya = app jaisa hisaab (kh-wa balOf ki copy — ek badlo to doosra). Sirf malik ko (waOut id rp-…-u-… = reply 'print' bhi chale); gahak ko KABHI kuch nahi. AI nahi.
  const UD_CASH_FROM = '2026-09-20', udBill = e => (Array.isArray(e.posBillIds) && e.posBillIds.length > 0) || !!e.posBill;
  const udSgn = e => (['credit', 'payment'].includes(e.kind) || (e.kind === 'purchaseCash' && String(e.date || '') >= UD_CASH_FROM && udBill(e))) ? 1 : ['borrow', 'collection'].includes(e.kind) ? -1 : 0;
  const udSkip = (e, id) => e.purchase === true && e.kind === 'borrow' && !String(id || '').startsWith('pos-') && udBill(e);
  function udCalc(docs, N, today) {
    const P = new Map(), A = new Map();
    for (const [id, x] of docs) {
      if (!x || x.deleted) continue;
      if (x.type === 'party') { P.set(id, x); continue; }
      if (x.type !== 'entry' || !x.partyId || udSkip(x, id)) continue;
      const a = A.get(x.partyId) || { b: 0, lc: '', fc: '' }; a.b += udSgn(x) * (Number(x.amount) || 0);
      const dt = String(x.date || ''); if (x.kind === 'collection' && dt > a.lc) a.lc = dt; if (x.kind === 'credit' && dt && (!a.fc || dt < a.fc)) a.fc = dt;
      A.set(x.partyId, a);
    }
    const days = d => d ? Math.round((new Date(today + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5) : null, rows = [];
    for (const [id, p] of P) {
      if (p.bank || p.kharcha || p.chhoot || p.active === false || !String(p.name || '').trim() || SKIP_RX.test(String(p.name))) continue;   // v2.6: 🧹 Chhoot / Discount khata udhaar nahi
      const a = A.get(id) || { b: 0, lc: '', fc: '' }, bal = (Number(p.opening) || 0) + a.b;
      if (bal < 10000) continue;
      const dy = days(a.lc || a.fc); if (dy != null && dy < N) continue;
      rows.push({ n: String(p.name).trim(), b: bal, d: dy, w: !!a.lc });
    }
    rows.sort((x, y) => y.b - x.b);
    return rows;
  }
  function udText(rows, N, t) {
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], top = rows.slice(0, 20), rest = rows.slice(20), sum = L => L.reduce((s, r) => s + r.b, 0);
    const L = [`🧾 Udhaar — ${N} din se wasooli nahi`, `${t.getDate()} ${MON[t.getMonth()]} · ${rows.length} khate · kul ${rs(sum(rows) / 100)}`, ''];
    if (!rows.length) L.push('✅ Aisa koi khata nahi.');
    top.forEach((r, i) => L.push(`${i + 1}. ${r.n} — ${rs(r.b / 100)} · ${r.d == null ? 'kabhi wasooli nahi' : r.w ? r.d + ' din' : r.d + ' din (wasooli kabhi nahi)'}`));
    if (rest.length) L.push('', `… aur ${rest.length} khate (${rs(sum(rest) / 100)})`);
    if (rows.length) L.push('', 'Is paigham par reply mein "print" likhein = thermal par list.');
    return L.join('\n');
  }
  async function udSend(why) {
    const cfg = await cfgGet(), N = Math.min(365, Math.max(7, Number(cfg.udDays) || 30)), t = now();
    try {
      const sn = await biz.collection('blueKhata').select('type', 'partyId', 'kind', 'amount', 'date', 'deleted', 'purchase', 'posBillIds', 'posBill', 'name', 'opening', 'bank', 'active', 'kharcha').get();
      const rows = udCalc(sn.docs.map(d => [d.id, d.data() || {}]), N, dayOf(t)), id = `rp-${dayOf(t)}-u-${Date.now().toString(36)}`;
      const txt = udText(rows, N, t), sum = rows.reduce((a, r) => a + r.b, 0);
      const ux = rows.length ? { cap: rpCap(`🧾 *Udhaar — ${N} din se wasooli nahi*`, `${rows.length} khate · kul ${rs(sum / 100)}`), fn: `Udhaar-${dayOf(t)}.pdf`,
        spec: { title: `NOOR TRADERS - UDHAAR (${N} din se wasooli nahi)`, sub: [`${dLong(dayOf(t))}   -   ${rows.length} khate   -   kul ${rs(sum / 100)}`],
          blocks: [{ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Khata', w: 30 }, { h: 'Baqaya', w: 14, r: 1 }, { h: 'Wasooli', w: 20 }], rows: rows.map((r, i) => [String(i + 1), r.n, rs(r.b / 100), r.d == null ? 'kabhi nahi' : r.w ? r.d + ' din pehle' : r.d + ' din (kabhi nahi)']) }],
          foot: ['Sirf woh khate jin se Rs 10,000+ lena hai aur ' + N + ' din se wasooli nahi aayi.'] } } : null;
      await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to: await waTo(), nm: 'Malik', kind: 'rem', eid: id, ...rpFields(txt, ux) });
      try { await access.doc('reportWa').set({ uAt: Date.now(), uN: rows.length, uWhy: String(why || '') }, { merge: true }); } catch {}
      log(`🧾 udhaar report WhatsApp par (${why}) — ${rows.length} khate`);
      return rows.length;
    } catch (e) { log('udhaar report: ' + e.message); await waErr('✕ Udhaar report nahi bani: ' + String((e && e.message) || e).slice(0, 300)); return -1; }
  }
  // v2.2 (15 Nov, malik: 'itni reports parhi nahi jayengi — bas inhein reports mein add kar do, item wise aur stock wise'): 📦 khatam hone wala maal SIRF maangne par
  //   ('reports' -> 8, waOnly 'k'). Wohi buildAlert (stock ÷ roz ki bikri) — 5 din se kam = list, 2 din se kam 🔴. Khud roz KABHI nahi. Rate / nafa is paigham mein nahi.
  async function khSend(why) {
    try {
      const a = await buildAlert({ ...(await cfgGet()), alertRed: 2, alertYellow: 5 }), t = now(), top = a.items.slice(0, 25), id = `rp-${dayOf(t)}-k-${Date.now().toString(36)}`;
      const L = ['📦 *Maal khatam hone wala* (5 din se kam)', `${a.redN} 🔴 (2 din se kam) · ${a.yellowN} 🟡`, ''];
      if (!top.length) L.push('✅ Aisa koi item nahi.');
      top.forEach((x, i) => L.push(`${i + 1}. ${x.lvl === 'red' ? '🔴' : '🟡'} ${x.n} — stock ${x.have} ${x.u} · roz ${x.daily} · ${x.left <= 0 ? 'KHATAM' : x.left + ' din'}`));
      if (a.redN + a.yellowN > top.length) L.push('', `… aur ${a.redN + a.yellowN - top.length} items`);
      if (top.length) L.push('', 'Stock = sab jagah ka jor · roz = 30 din ki ausat bikri. Reply "print" = thermal.');
      const all = a.items.filter(x => x.lvl === 'red' || x.lvl === 'yellow'), kx = all.length ? { cap: rpCap('📦 *Maal khatam hone wala* (5 din se kam)', `${a.redN} 🔴 (2 din se kam) · ${a.yellowN} 🟡`), fn: `Maal-khatam-${dayOf(t)}.pdf`,
        spec: { title: 'NOOR TRADERS - MAAL KHATAM HONE WALA (5 din se kam)', sub: [`${dLong(dayOf(t))}   -   ${a.redN} laal (2 din se kam)   -   ${a.yellowN} peela`],
          blocks: [{ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 30 }, { h: 'Stock', w: 12, r: 1 }, { h: 'Roz bikri', w: 9, r: 1 }, { h: 'Kitne din', w: 9, r: 1 }], rows: all.map((x, i) => [String(i + 1), x.n, `${x.have} ${x.u || ''}`.trim(), String(x.daily), x.left <= 0 ? 'KHATAM' : x.left + ' din']), bold: i => all[i] && all[i].lvl === 'red' }],
          foot: ['Stock = sab jagah ka jor - roz = 30 din ki ausat bikri - moti line = 2 din se kam (laal)'] } } : null;
      await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to: await waTo(), nm: 'Malik', kind: 'rem', eid: id, ...rpFields(L.join('\n'), kx) });
      log(`📦 khatam hone wala maal WhatsApp par (${why}) — ${top.length} items`); return top.length;
    } catch (e) { log('khatam report: ' + e.message); await waErr('✕ Khatam hone wale maal ki report nahi bani: ' + String((e && e.message) || e).slice(0, 300)); return -1; }
  }
  async function hzSend(why, full) {
    try { await hzPull(); } catch {}
    const t = now(), id = `rp-${dayOf(t)}-h-${Date.now().toString(36)}`, to = await waTo();
    const hf = hzFields(t, full);   // v2.7: 📄 PDF
    try { await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, ...hf }); } catch (e) { log('waOut hazri: ' + e.message); return 0; }
    if (!WA_FOR) { const mb = await waMb(); if (mb && mb !== to) { try { await biz.collection('waOut').doc(id + 'm').create({ st: 'new', at: Date.now(), to: mb, nm: 'Mubeen', kind: 'rem', eid: id + 'm', ...hf }); } catch (e) { log('waOut hazri Mubeen: ' + e.message); } } }
    try { await access.doc('hazriWa').set({ sent: Date.now(), why: String(why || ''), ver: VER }, { merge: true }); } catch {}
    log(`👥 hazri WhatsApp par (${why})`);
    return 1;
  }
  // ---------- 📸 v2.8 (6 Dec, malik: "mujhe daily sale wale hisaab ki pic chahiye har ek ghanta baad — mere number par PC bheje"):
  //   har ghante ke shuru mein (hrFrom–hrTo) aaj ke Daily Sale ka hisaab (app ke Daily jaisa: Sale · Wasooli · Akhrajat · Galle mein hona + Wasooli / Akhrajat ki list)
  //   EK tasveer (wa-a4.ps1 -Mode daily) -> waOut {im} SIRF malik ko. Pichhle ghante se kuch na badla = nahi bheji. Tasveer na bane = PDF, wo bhi na bane = likhai. AI nahi.
  const HR_ROWS = 45;
  async function hrData(day) {
    const ks = await biz.collection('blueKhata').where('date', 'in', [day, prevDay(day)]).get(), rows = ks.docs.map(x => ({ ...x.data(), id: x.id }));
    const d = dailyOf(day, rows), ent = rows.filter(r => r.type === 'entry' && !r.deleted && r.date === day).sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
    const ids = [...new Set(ent.map(e => String(e.partyId || '')).filter(Boolean))], nm = {};
    for (let i = 0; i < ids.length; i += 100) { try { const sn = await biz.firestore.getAll(...ids.slice(i, i + 100).map(id => biz.collection('blueKhata').doc(id))); sn.forEach(x => { if (x.exists) nm[x.id] = String((x.data() || {}).name || ''); }); } catch (e) { log('hr naam: ' + e.message); } }
    const name = e => String(nm[e.partyId] || e.account || e.note || '-').replace(/\s+/g, ' ').trim().slice(0, 40) || '-';
    const inD = e => !(['collection', 'payment', 'expense'].includes(e.kind) && e.dailyIncluded === false);
    const W = ent.filter(e => e.kind === 'collection' && inD(e)).map(e => ({ n: name(e), a: Number(e.amount) || 0 }));
    const A = ent.filter(e => (e.kind === 'expense' || e.kind === 'payment' || e.kind === 'purchaseCash') && inD(e)).map(e => ({ n: name(e), a: Number(e.amount) || 0 }));
    const galla = (Number(d.sale) || 0) + (Number(d.collection) || 0) + (Number(d.opening) || 0) - (Number(d.expense) || 0) - (Number(d.payment) || 0) - (Number(d.change) || 0);
    const sig = [d.sale, d.collection, d.expense, d.payment, d.opening, d.change, W.length, A.length].join('|');
    return { d, W, A, galla, sig, rows, name };   // v2.9: rows / name = tasveerein (hrPics)
  }
  // ---------- 📷 v2.9 (9 Dec, malik: 'pdf ma bills ki tasveerin or samana ki tasveerian bi ani chahie'): ghante wali PDF ke aakhir mein '📷 Tasveerein' —
  //   AAJ ki entry (Wasooli / Akhrajat / Saman / Payment…) ya aaj ke purchase bill (appPurchases) ki tasveer, SIRF pichhli dafa ke baad wali (st.hrPicAt).
  //   entryPhotos/<id> {photos | billPhotos | goodsPhotos} — chhota namoona (_t) aur reminder (n-) nahi. Ek PDF mein 24 tak (naye pehle), baqi ki ginti.
  //   Tasveerein hon = PDF (hisaab + tasveerein) wa-media\bp-*.pdf se (Firestore 1 MB se bari) · na hon = pehle jaisi tasveer. AI nahi.
  const HR_PICS = 24, PH_KEYS = [['billPhotos', 'Bill'], ['goodsPhotos', 'Samaan'], ['photos', 'Tasveer']];
  const KIND_NM = { collection: 'Wasooli', credit: 'Saman diya', borrow: 'Saman liya', payment: 'Payment di', expense: 'Kharcha', purchaseCash: 'Cash khareed' };
  const tmOf = ms => { const x = new Date(Number(ms) || 0), h = x.getHours(); return `${((h + 11) % 12) + 1}:${pad2(x.getMinutes())} ${h < 12 ? 'am' : 'pm'}`; };
  async function hrPics(day, x, since) {
    const out = []; let n = 0;
    let sn; try { sn = await biz.collection('entryPhotos').where('at', '>=', since).get(); } catch (e) { log('📷 tasveerein parh na saka: ' + e.message); return { list: [], more: 0, err: 1 }; }
    const byId = new Map(x.rows.map(r => [String(r.id), r])), pur = {};
    const pIds = sn.docs.map(d => d.id).filter(id => !byId.has(id) && /^p[a-z0-9]{6,}$/i.test(id));
    for (let i = 0; i < pIds.length; i += 100) { try { const a = await biz.firestore.getAll(...pIds.slice(i, i + 100).map(id => biz.collection('appPurchases').doc(id))); a.forEach(d => { if (d.exists) pur[d.id] = d.data() || {}; }); } catch (e) { log('📷 purchase bill: ' + e.message); } }
    const seen = new Set();
    for (const d of sn.docs) {
      const id = d.id, v = d.data() || {};
      if (/_t$/.test(id) || /^n-/.test(id)) continue;
      let head = '', line2 = '';
      const r = byId.get(id), pb = pur[id];
      if (r) {
        if (r.deleted || r.date !== day || !['entry', 'dayPhoto'].includes(r.type)) continue;
        head = r.type === 'dayPhoto' ? 'Din ki tasveer' : x.name(r);
        line2 = [r.type === 'dayPhoto' ? '' : (KIND_NM[r.kind] || String(r.kind || '')), Number(r.amount) ? rs((Number(r.amount) || 0) / 100) : ''].filter(Boolean).join(' - ');
      } else if (pb) {
        if (String(pb.date || '') !== day && dayOf(new Date(Number(pb.createdAt) || 0)) !== day) continue;
        head = String(pb.partyName || 'Purchase bill').replace(/\s+/g, ' ').trim().slice(0, 40);
        line2 = ['Purchase bill', Number(pb.total) ? rs(pb.total) : ''].filter(Boolean).join(' - ');
      } else continue;
      for (const [k, lab] of PH_KEYS) {
        for (const u of (Array.isArray(v[k]) ? v[k] : []).slice(0, 3)) {
          const m = /^data:image\/jpe?g;base64,(.+)$/i.exec(String(u || '')); if (!m) continue;
          const key = m[1].slice(0, 80) + m[1].length; if (seen.has(key)) continue; seen.add(key);
          let b; try { b = Buffer.from(m[1], 'base64'); } catch { continue; }
          if (!b.length || b.length > 2500000) continue;
          n++; out.push({ at: Number(v.at) || 0, b, cap: [`${lab} - ${head}`, [line2, tmOf(v.at)].filter(Boolean).join(' - ')] });
        }
      }
    }
    out.sort((a, b) => b.at - a.at);
    return { list: out.slice(0, HR_PICS), more: Math.max(0, n - HR_PICS) };
  }
  function bpClean() {   // v2.9: wa-media ki purani ghante wali PDF (2 din+) mita do
    try { const D = path.join(DIR, 'wa-media'); for (const f of fs.readdirSync(D)) { if (!/^bp-[A-Za-z0-9_-]+\.pdf$/.test(f)) continue; const fp = path.join(D, f); try { if (Date.now() - fs.statSync(fp).mtimeMs > 2 * 864e5) fs.unlinkSync(fp); } catch {} } } catch {}
  }
  function hrParts(day, x, t) {
    const P = v => rs((Number(v) || 0) / 100), d = x.d, akh = (Number(d.expense) || 0) + (Number(d.payment) || 0), h = t.getHours(), tm = `${((h + 11) % 12) + 1}:${pad2(t.getMinutes())} ${h < 12 ? 'am' : 'pm'}`;
    const dt = new Date(day + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const cut = L => { if (L.length <= HR_ROWS) return L.map(r => ({ n: r.n, a: P(r.a) })); const top = L.slice(-(HR_ROWS - 1)), rest = L.slice(0, L.length - top.length); return [{ n: `Is se pehle ki ${rest.length} entries`, a: P(rest.reduce((s, r) => s + r.a, 0)) }, ...top.map(r => ({ n: r.n, a: P(r.a) }))]; };
    const none = [{ n: 'Abhi koi entry nahi', a: '' }];
    const tiles = [{ k: 'Sale', v: P(d.sale) }, { k: 'Wasooli', v: P(d.collection) }, { k: 'Akhrajat', v: P(akh) }, { k: 'Kal ka change', v: P(d.opening) }, { k: 'Aaj ka change', v: P(d.change) }, { k: 'GALLE MEIN HONA', v: P(x.galla), hi: '1' }];
    const secs = [{ h: `Wasooli (${x.W.length})`, tot: P(d.collection), rows: x.W.length ? cut(x.W) : none }, { h: `Akhrajat (${x.A.length})`, tot: P(akh), rows: x.A.length ? cut(x.A) : none }];
    const spec = { W: 900, fonts: { la: 'Segoe UI,Arial,Tahoma' }, title: 'NOOR TRADERS - DAILY SALE', sub: `${dLong(day)}   |   ${tm} tak`, tiles, secs, foot: 'Blue Khata  -  har ghante ka hisaab' };
    const cap = `📒 *Daily Sale — ${dt}* (${tm} tak)\nSale: ${P(d.sale)} · Wasooli: ${P(d.collection)} · Akhrajat: ${P(akh)}\n*Galle mein hona: ${P(x.galla)}*`;
    const full = [`📒 *Daily Sale — ${dt}* (${tm} tak)`, `Sale: ${P(d.sale)}`, `Wasooli: ${P(d.collection)}`, `Akhrajat: ${P(akh)}`, `Kal ka change: ${P(d.opening)}`, `Aaj ka change: ${P(d.change)}`, `Galle mein hona: ${P(x.galla)}`, '', `Wasooli (${x.W.length}):`, ...x.W.map(r => `${r.n} — ${P(r.a)}`), '', `Akhrajat (${x.A.length}):`, ...x.A.map(r => `${r.n} — ${P(r.a)}`)].join('\n');
    const KVc = [{ h: '', w: 26 }, { h: '', w: 16, r: 1 }];
    const pdf = { title: 'NOOR TRADERS - DAILY SALE', sub: [`${dLong(day)}   -   ${tm} tak`], blocks: [{ cols: KVc, rows: tiles.map(z => [z.k, z.v]), bold: i => i === 5 },
      { h: secs[0].h + '   ' + secs[0].tot }, { cols: KVc, rows: secs[0].rows.map(r => [r.n, r.a]) }, { h: secs[1].h + '   ' + secs[1].tot }, { cols: KVc, rows: secs[1].rows.map(r => [r.n, r.a]) }] };
    return { spec, cap, full, pdf, fn: `Daily-Sale-${day}-${pad2(h)}${pad2(t.getMinutes())}.pdf` };
  }
  async function hrImg(spec) {   // JPEG Buffer | null (Windows ke baghair / PowerShell na chale = null -> PDF)
    const PS1 = path.join(DIR, 'wa-a4.ps1'), TMP = path.join(DIR, 'wa-tmp');
    if (process.platform !== 'win32' || !fs.existsSync(PS1)) return null;
    try { fs.mkdirSync(TMP, { recursive: true }); } catch {}
    const base = path.join(TMP, 'daily-' + Date.now()), specF = base + '.json', outF = base + '-1.jpg';
    const ps = () => new Promise(res => require('child_process').execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-Mode', 'daily', '-Spec', specF, '-Out', base], { timeout: 60000, windowsHide: true, maxBuffer: 1 << 20 }, (e, so, se) => res({ out: String(so || ''), err: String(se || (e && e.message) || '') })));
    try {
      for (const q of [84, 68, 52]) {
        fs.writeFileSync(specF, JSON.stringify({ ...spec, q }), 'utf8');
        const r = await ps();
        if (!r.out.includes('OK ') || !fs.existsSync(outF)) { log('📸 tasveer nahi bani: ' + (r.out + ' ' + r.err).replace(/\s+/g, ' ').slice(0, 200)); return null; }
        const b = fs.readFileSync(outF); if (b.length <= 850000) return b;
      }
      log('📸 tasveer bohat bari — PDF jayegi'); return null;
    } catch (e) { log('📸 tasveer: ' + e.message); return null; }
    finally { for (const f of [specF, outF]) { try { fs.unlinkSync(f); } catch {} } }
  }
  async function hrSend(why, force) {
    const t = now(), day = dayOf(t), st = readSt();
    const x = await hrData(day), q0 = Date.now(), since = Math.max(Number(st.hrPicAt) || 0, new Date(day + 'T00:00:00').getTime());
    const P = PL ? await hrPics(day, x, since) : { list: [], more: 0 };
    if (!force && st.hrSig === day + '#' + x.sig && !P.list.length) { log('📸 ghante ki tasveer: kuch nahi badla — nahi bheji'); try { await access.doc('reportWa').set({ hAt: Date.now(), hSame: 1, hWhy: String(why || '') }, { merge: true }); } catch {} return 0; }
    const p = hrParts(day, x, t), id = `rp-${day}-q-${Date.now().toString(36)}`;
    let f = null, img = null, np = 0;
    if (P.list.length) {   // v2.9: 📷 tasveerein = PDF (hisaab + tasveerein), file wa-media\bp-*.pdf
      try {
        const spec = { ...p.pdf, blocks: [...p.pdf.blocks, { pics: P.list, title: `TASVEEREIN (${P.list.length}${P.more ? ' - aur ' + P.more + ' app mein' : ''})  -  ${tmOf(since)} ke baad` }] };
        const buf = PL.make(spec), D = path.join(DIR, 'wa-media'), fnm = `bp-${id}.pdf`;
        fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(path.join(D, fnm), buf); bpClean();
        np = P.list.length;
        f = { txt: rpCap(p.cap, `📷 ${np} tasveer${P.more ? ' (+' + P.more + ' aur)' : ''} — bill / samaan`), pt: p.full, pf: fnm, fn: p.fn };
        log(`📷 ghante ki PDF: ${np} tasveerein · ${Math.round(buf.length / 1024)} KB`);
      } catch (e) { log('📷 tasveer wali PDF nahi bani: ' + e.message); f = null; }
    }
    if (!f) { img = await hrImg(p.spec); f = img ? { txt: p.cap, pt: p.full, im: img } : rpFields(p.full, { cap: rpCap(p.cap), spec: p.pdf, fn: p.fn }); }
    await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to: await waTo(), nm: 'Malik', kind: 'rem', eid: id, ...f });
    st.hrSig = day + '#' + x.sig; if (P.list.length || !P.err) st.hrPicAt = q0; saveSt(st);
    try { await access.doc('reportWa').set({ hAt: Date.now(), hSame: 0, hImg: img ? 1 : 0, hPic: np, hWhy: String(why || ''), hErr: '' }, { merge: true }); } catch {}
    log(`📸 Daily Sale ${np ? 'PDF + ' + np + ' tasveer' : img ? 'tasveer' : 'PDF / likhai (tasveer nahi bani)'} WhatsApp par (${why})`);
    return 1;
  }
  const hrDue = (cfg, t, st) => { if (!rzOn(cfg) || cfg.hrOn === false || cfg.waOn === false) return ''; const mm = t.getHours() * 60 + t.getMinutes(), m = v => { const [h, mi] = String(v || '').split(':').map(Number); return Number.isFinite(h) ? h * 60 + (mi || 0) : -1; }, a = m(cfg.hrFrom || '10:00'), b = m(cfg.hrTo || '21:00');
    if (a < 0 || b < 0 || mm < a || mm > b + 12 || t.getMinutes() > 12) return ''; const key = dayOf(t) + '-' + pad2(t.getHours()); return st.hrKey === key ? '' : key; };
  // v1.5: 📲 malik ke WhatsApp par (waOut → wa-out, dukan ka Business number). Raqam khata = paisa (÷100), POS = rupay.
  // ---------- 🤖 v3.0: WhatsApp AI ka khulasa (malik 9 Dec: '3-4' — shaam ki report mein, alag paigham nahi) ----------
  async function waiRead(day) {
    const g = async n => { try { const x = await access.doc(n).get(); return (x.exists && x.data()) || {}; } catch { return {}; } };
    const d = await g('waAiLog'), st = d.st && d.st.d === day ? d.st : null; if (!st || !(Number(st.n) > 0)) return null;
    const jp = v => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
    const isDay = x => { const t = Number(x && x.at) || 0; return t > 0 && dayOf(new Date(t)) === day; };
    const L = jp(d.j).filter(isDay), K = {}; for (const x of L) if (x.k) K[x.k] = (K[x.k] || 0) + 1;
    const k = st.k && typeof st.k === 'object' ? st.k : K, n = v => Number(v) || 0;
    const dn = ((await g('waAiDone')).m) || {}, wk = w => String(w || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
    const SK = jp((await g('waAiSk')).j).filter(isDay), open = SK.filter(x => !dn[wk(x.w)]);
    const ph = v => String(v || '').replace(/^(\d{4})(\d{5,})$/, '$1-$2'), who = x => String(x.nm || '').trim().slice(0, 24) || ph(x.ph);
    return { n: n(st.n), pa: n(k.parchi), sk: Math.max(n(k.shikayat), SK.length), sko: open.length, py: n(k.paisa), hl: n(k.haal), sw: n(k.sawal), j: n(st.j), jw: d.jw === true, x: n(st.x),
      skL: open.slice(0, 5).map(x => [who(x), String(x.s || '').slice(0, 70)]), pyL: [...new Set(L.filter(x => x.k === 'paisa').map(who))].slice(0, 6) };
  }
  function waiLines(a) {
    return [`🤖 *WhatsApp AI* (aap ka number): ${a.n} paigham`, `🧾 parchi ${a.pa} · 📣 shikayat ${a.sk}${a.sko ? ' (' + a.sko + ' baqi)' : ''} · 💰 rate / paisa ${a.py} · 📦 haal ${a.hl}`,
      a.jw ? `💬 jawab gaye: ${a.j}` : '💬 jawab BAND', ...a.skL.map(([w, t]) => `📣 baqi — ${w}: ${t}`), a.pyL.length ? `💰 aap dekhein: ${a.pyL.join(', ')}` : '', a.x ? `⛔ roz ki hadd poori (${a.x} paigham AI ko nahi gaye)` : ''].filter(Boolean);
  }
  function waiBlocks(a) {
    return [{ h: 'WhatsApp AI (aap ka number)' }, { cols: KV, rows: [['AI ko paigham', String(a.n)], ['Parchi (print)', String(a.pa)], ['Shikayat', a.sk + (a.sko ? ` (${a.sko} baqi)` : '')], ['Rate / paisa (aap dekhein)', String(a.py)], ['Order ka haal', String(a.hl)], ['Jawab gaye', a.jw ? String(a.j) : 'BAND']] },
      ...(a.skL.length ? [{ h: 'Shikayat baqi' }, { cols: [{ h: 'Kis ki', w: 16 }, { h: 'Kya', w: 26 }], rows: a.skL }] : [])];
  }
  function waTexts(r, cfg) {
    const dt = new Date(r.day + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), t = new Date(r.at), tm = `${pad2(t.getHours())}:${pad2(t.getMinutes())}`, P = v => rs((Number(v) || 0) / 100), out = [];
    if (cfg.waD !== false) { const k = r.khata;
      const galla = k ? (Number(k.sale) || 0) + (Number(k.collection) || 0) + (Number(k.opening) || 0) - (Number(k.expense) || 0) - (Number(k.payment) || 0) - (Number(k.change) || 0) : 0;
      out.push(['d', k ? [`📒 *Daily Sale — ${dt}* (${tm} tak)`, `Sale: ${P(k.sale)}`, `Wasooli: ${P(k.collection)}`, `Akhrajat: ${P((Number(k.expense) || 0) + (Number(k.payment) || 0))}`, `Kal ka change: ${P(k.opening)}`,
        `Aaj ka change: ${P(k.change)}`, `Galle mein hona: ${P(galla)}`,
        `Udhaar diya: ${P(k.credit)}`, '', `🖥 POS sale: ${rs(r.sale.total)} · ${r.sale.n} bill`, `cash ${rs(r.sale.cash)} · udhaar ${rs(r.sale.credit)}`, ...(r.wai ? ['', ...waiLines(r.wai)] : [])].filter((x, i, A) => x !== '' || A[i + 1]).join('\n') : `📒 *Daily Sale — ${dt}*\nKhata nahi parha ja saka`,
        k ? { cap: rpCap(`📒 *Daily Sale — ${dt}* (${tm} tak)`, `Sale: ${P(k.sale)} · Galle mein hona: ${P(galla)}`), fn: `Daily-Sale-${r.day}.pdf`,
          spec: { title: 'NOOR TRADERS - DAILY SALE', sub: [`${dLong(r.day)}   -   ${tm} tak`], blocks: [
            { cols: KV, rows: [['Sale', P(k.sale)], ['Wasooli', P(k.collection)], ['Akhrajat', P((Number(k.expense) || 0) + (Number(k.payment) || 0))], ['Kal ka change', P(k.opening)], ['Aaj ka change', P(k.change)], ['Galle mein hona', P(galla)], ['Udhaar diya', P(k.credit)]], bold: i => i === 5 },
            { h: 'POS' }, { cols: KV, rows: [['POS sale', rs(r.sale.total)], ['Bill', String(r.sale.n || 0)], ['Cash', rs(r.sale.cash)], ['Udhaar', rs(r.sale.credit)]] }, ...(r.wai ? waiBlocks(r.wai) : [])] } } : null]); }
    if (cfg.waL !== false) { const L = r.larka || [], sum = L.reduce((a, x) => a + (Number(x.t) || 0), 0), bills = L.reduce((a, x) => a + (Number(x.c) || 0), 0), W = r.larkaWs && Number(r.larkaWs.c) > 0 ? r.larkaWs : null, wTxt = W ? `📦 Wholesale (alag, upar shamil nahi): ${rs(W.t)} · ${W.c} bill` : '';
      out.push(['l', [`👦 *Larka-wise — ${dt}* (${tm} tak)`, ...(L.length ? L.map((x, i) => `${i + 1}. ${x.n} — ${rs(x.t)} · ${x.c} bill`) : ['Aaj kisi larke ke naam bill nahi']), ...(wTxt ? ['', wTxt] : [])].join('\n'),
        L.length ? { cap: rpCap(`👦 *Larka-wise — ${dt}* (${tm} tak)`, `${L.length} larke · kul ${rs(sum)} · ${bills} bill`, wTxt), fn: `Larka-wise-${r.day}.pdf`,
          spec: { title: 'NOOR TRADERS - LARKA-WISE SALE', sub: [`${dLong(r.day)}   -   ${tm} tak`], blocks: [{ cols: [{ h: '#', w: 3, r: 1 }, { h: 'Larka', w: 24 }, { h: 'Sale', w: 14, r: 1 }, { h: 'Bill', w: 6, r: 1 }], rows: [...L.map((x, i) => [String(i + 1), x.n, rs(x.t), String(x.c)]), ['', 'KUL', rs(sum), String(bills)], ...(W ? [['', 'Wholesale (alag)', rs(W.t), String(W.c)]] : [])], bold: i => i === L.length }] } } : null]); }
    if (cfg.waP !== false) { const T = r.topNafa || [];
      out.push(['p', [`💰 *Profit — ${dt}* (${tm} tak)`, `Sale: ${rs(r.sale.total)} · ${r.sale.n} bill`, `Nafa (andaza): ~${rs(r.sale.profit)} (${r.sale.profitPct}%)`, r.lossN ? `⚠️ Ghaate wale bill: ${r.lossN} (${rs(r.lossRs)})` : '',
        T.length ? '\nSab se zyada nafa:' : '', ...T.map((x, i) => `${i + 1}. ${x.n} — ${rs(x.rs)}`)].filter(Boolean).join('\n'),
        { cap: rpCap(`💰 *Profit — ${dt}* (${tm} tak)`, `Sale ${rs(r.sale.total)} · Nafa ~${rs(r.sale.profit)} (${r.sale.profitPct}%)`), fn: `Profit-${r.day}.pdf`,
          spec: { title: 'NOOR TRADERS - PROFIT (andaza)', sub: [`${dLong(r.day)}   -   ${tm} tak`], blocks: [
            { cols: KV, rows: [['Sale', rs(r.sale.total)], ['Bill', String(r.sale.n || 0)], ['Nafa (andaza)', '~' + rs(r.sale.profit)], ['Nafa %', String(r.sale.profitPct) + '%'], ...(r.lossN ? [['Ghaate wale bill', `${r.lossN} (${rs(r.lossRs)})`]] : [])], bold: i => i === 2 },
            ...(T.length ? [{ h: 'Sab se zyada nafa' }, { cols: [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 30 }, { h: 'Nafa', w: 14, r: 1 }], rows: T.map((x, i) => [String(i + 1), x.n, rs(x.rs)]) }] : [])] } }]); }
    if (cfg.waH !== false && hzRead()) { const tt = now(), sp = hzSpec(hzRead(), tt, true), dt2 = tt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      out.push(['h', hzText(hzRead(), tt, true), sp ? { cap: rpCap(`👥 *Hazri — ${dt2}* (${hz12(tt.getHours() * 60 + tt.getMinutes())} tak)`, sp.sum), spec: sp.spec, fn: sp.fn } : null]); }
    return out;
  }
  async function waSend(r, cfg, why) {
    let n = 0;
    if (cfg.waOn !== false) {
      const to = await waTo(), stamp = Date.now().toString(36);
      if (cfg.waD !== false && cfg.waA !== false && (!WA_FOR || WA_FOR.slice(-10) === String(to || '').replace(/\D/g, '').slice(-10))) { try { r.wai = await waiRead(r.day); } catch (e) { log('🤖 WhatsApp AI khulasa: ' + e.message); } }   // v3.0: sirf malik ki apni report mein
      for (const [k, txt, x] of waTexts(r, cfg)) { const id = `rp-${r.day}-${k}-${stamp}`, f = rpFields(txt, x); try { await biz.collection('waOut').doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, ...f }); n++; } catch (e) { log('waOut: ' + e.message); }
        if (k === 'h' && !WA_FOR) { const mb = await waMb(); if (mb && mb !== to) { try { await biz.collection('waOut').doc(id + 'm').create({ st: 'new', at: Date.now(), to: mb, nm: 'Mubeen', kind: 'rem', eid: id + 'm', ...f }); } catch (e) { log('waOut Mubeen: ' + e.message); } } } }
    }
    try { await access.doc('reportWa').set({ at: Date.now(), day: r.day, n, why: String(why || ''), ver: VER }); } catch (e) { log('reportWa: ' + e.message); }
    return n;
  }
  async function runReport(day, cfg, why) {
    const r = await buildReport(day, cfg, null);   // v1.3: ⏰ khatam-maal ka hisaab band (report mein alert card nahi)
    await access.doc('report-' + day).set(r);
    try { const old = new Date(day + 'T12:00:00'); old.setDate(old.getDate() - KEEP_DAYS); await access.doc('report-' + dayOf(old)).delete(); } catch {}
    const body = `Sale ${rs(r.sale.total)} · Nafa ~${rs(r.sale.profit)}` + (r.flags.length ? ` · ⚠️ ${r.flags.length} baatein` : ' · ✓ sab theek');
    log(`🌙 report ${day} (${why}): ${body}`);
    if (why === 'raat' && !rzOn(cfg)) { log('🔕 roz khud BAND — WhatsApp / notification nahi (report sirf app mein)'); return r; }
    try { const wn = await waSend(r, cfg, why); log(`📲 WhatsApp: ${wn} report line mein`); } catch (e) { log('WhatsApp report masla: ' + e.message); }
    try { const x = await pushOwner(`🌙 Aaj ki report (${new Date(day + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })})`, body, 'report-' + day, LINK + '?report=' + day); log(`push: ${x?.successCount ?? 0} phone`); } catch (e) { log('push masla: ' + e.message); }
    return r;
  }
  // ---------- 💰 v3.1: Profit khata (app v2.510.0, malik 14 Dec: 'alehda account profit ka — daily 7 bje tak ka profit auto, us din ka harcha minus') ----------
  // Din D = (D-1 7 bje se D 7 bje tak ke POS bill) — 7 bje ke baad wala bill agle din mein, koi bill chhoot-ta nahi. Nafa ka hisaab WAHI jo buildReport
  // (bill − COGS, warna line × khareed rate; cancel / andar ka lena-dena bahar) — ek badlo to doosra. Sirf SELECT.
  // -> blueAccess/profitBook {d: {<din>: {p, s, n, a}} (PAISA), h: 19} — rules mein sirf malik parhta hai. Kharcha app khud ghatati hai (app ki entries).
  // Kab: 7 bje ke baad pehla chakkar = aaj + kal + parson dobara (bill badle / wapsi) · baqi chakkar = pichhle 62 din mein jo din nahi bana, EK fi chakkar.
  const PB_H = 19, PB_DAYS = 62;
  let pbHave = null;
  // v3.2 (15 Dec, malik: 'Din ka nafa par click karein to har bill ka nafa aa jaye'): withBills = us din ke har bill ka nafa + items
  //   -> blueAccess/pbBills-<din> {d, j: JSON [[SaleNo, waqt ms, party, sale, nafa, [[item, tadad, rate, khareed fi pc]...]]...], n, cut, a} (RUPAY).
  //   Hisaab BILKUL din ke nafa jaisa (ek hi loop) — bill ka nafa = sale − khareed (item ka ABHI ka rate). Din ka total dobara bane aur bills na bane = purani bills doc MITAO
  //   (app dekhe to PC se nayi maange) — dono kabhi alag na hon. Sirf SELECT.
  // v3.3 (15 Dec, malik: 'naya chip same as POS nafa' + 'ya nuqsan kaise ha dekhna' + 'report har time open karne par foran'): har line ka DOOSRA khareed =
  //   POS ka apna SaleDetail.Cost (bill bante waqt POS ne likha — purana rate, aaj badle to nahi badalta; khali = abhi ka rate + nishan fb 1) -> din pp, bill np.
  //   Har ghaate wale bill ki WAJAH (why): chhoot (items ka jor − bill) · wapsi / minus bill · items POS mein nahi · khareed se kam rate · muft (Bonus).
  //   Bonus (muft maal) ki khareed ab nafa se minus (stock mein bhi Qty + Bonus jata hai — POS usp_SaleDetail_DeleteBySaleID). Items JOIN -> LEFT JOIN (mita item bhi gine).
  //   Bill row: [SaleNo, waqt, party, sale, nafa, [[item, tadad, rate, khareed abhi, khareed POS, fb]], nafa POS, why]. Sirf SELECT.
  let pbDbg = '', pbDbgN = 0;   // 🔎 ghaate ke namoone log mein — fi chalne 6 din tak (dobara wale 62 din ka shor nahi)
  // v3.4 (15 Dec, malik 'Ok'): BILL KE ANDAR WAPSI — counter bill mein gahak ka wapas aaya maal (dbo.SaleReturn.SaleID = wohi bill) bill ka TotalSale kam kar deta hai,
  //   magar wapas aaye maal ki khareed pehle kabhi nahi gini jati thi = jhoota ghaata (bill 60, items 4730 · minus bill −4839 jaise). Ab jis bill ki juri wapsi
  //   bill se KATI ho (items ka jor − bill >= wapsi − 2) us maal ki khareed nafa mein wapas. Khareed = item ka ABHI ka rate (SaleReturnDetail mein POS ka Cost khana
  //   nahi). Cancel wapsi (3) nahi. Wapsi juri magar bill kam nahi hua = kuch nahi (sirf wajah mein). Sirf SELECT.
  async function retOf(p, a, b) {
    const m = new Map(); let rows = [];
    try {
      rows = (await p.request().input('a', sql.DateTime, a).input('b', sql.DateTime, b).query(`SELECT r.SaleID, r.SaleReturnID, r.TotalSaleReturn AS TR, d.Qty, ISNULL(d.Bonus,0) AS BN, d.Rate AS LR, ISNULL(i.PackQty,0) AS Pack,
        ISNULL(NULLIF(br.SaleRate,0), i.SaleRate) AS SR, ISNULL(NULLIF(br.PurchaseRate,0), i.PurchaseRate) AS PR, ISNULL(i.ItemName, '(item POS mein nahi #' + CONVERT(varchar(12), d.ItemID) + ')') AS NM
        FROM dbo.SaleReturn r JOIN dbo.Sale s ON s.SaleID = r.SaleID LEFT JOIN dbo.SaleReturnDetail d ON d.SaleReturnID = r.SaleReturnID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID
        LEFT JOIN dbo.ItemBranchRate br ON br.ItemID = d.ItemID AND br.BranchID = 1
        WHERE s.SaleDate >= @a AND s.SaleDate < @b AND ISNULL(r.DocStatusID, 0) <> 3`)).recordset || [];
    } catch (e) { log('↩ bill ke andar wapsi nahi parhi (nafa pehle jaisa): ' + e.message); return m; }
    for (const x of rows) {
      const k = Number(x.SaleID); let o = m.get(k); if (!o) { o = { R: 0, ids: new Set(), c: 0, L: [] }; m.set(k, o); }
      const rid = Number(x.SaleReturnID); if (!o.ids.has(rid)) { o.ids.add(rid); o.R += Number(x.TR) || 0; }
      if (x.Qty == null) continue;
      const pk = Number(x.Pack) || 0, sr = Number(x.SR) || 0, q = Math.abs(Number(x.Qty) || 0), bn = Math.abs(Number(x.BN) || 0), lr = Math.abs(Number(x.LR) || 0);
      const pc = pieceCost(perPiece(x.PR, pk, sr), pk, sr);
      o.c += (q + bn) * pc; o.L.push([String(x.NM || '').trim().slice(0, 46), q, lr, pc]);
    }
    return m;
  }
  // bill se kitni wapsi kati: juri wapsi R aur items ka jor − bill (gap) >= R − hadd  ->  { R, c: wapas aaye maal ki khareed, L }  |  null
  const retCut = (o, gap) => (o && o.R > 0 && gap >= o.R - Math.max(2, o.R * 0.005) ? o : null);
  // v3.5: 'stock fraq' khate ki wapsi (ZYADA nikla maal — post-farq Return, khareed rate par) us din mein
  async function sfRetOf(p, a, b) {
    try {
      const rows = (await p.request().input('a', sql.DateTime, a).input('b', sql.DateTime, b).query(`SELECT r.TotalSaleReturn AS TR, pt.PartyName AS PN FROM dbo.SaleReturn r LEFT JOIN dbo.Party pt ON pt.PartyID = r.PartyID
        WHERE r.SaleReturnDate >= @a AND r.SaleReturnDate < @b AND ISNULL(r.DocStatusID, 0) <> 3`)).recordset || [];
      let z = 0, n = 0; for (const x of rows) if (SF_RX.test(String(x.PN || '').trim())) { z += Math.abs(Number(x.TR) || 0); n++; }
      return { z, n, ok: 1 };
    } catch (e) { log('📉 stock fraq ki wapsi nahi parhi: ' + e.message); return { z: 0, n: 0, ok: 0 }; }
  }
  async function pbCalc(day, withBills) {
    const p = await getPool();
    const b = new Date(day + 'T00:00:00'); b.setHours(PB_H, 0, 0, 0); const a = new Date(b); a.setDate(a.getDate() - 1);
    const cg = await colOf(p, 'dbo.Sale', 'COGS'), cogsSel = cg ? 's.[' + cg.replace(/]/g, ']]') + '] AS COGS' : 'CAST(NULL AS FLOAT) AS COGS';
    const bills = (await p.request().input('a', sql.DateTime, a).input('b', sql.DateTime, b).query(`SELECT s.SaleID, s.TotalSale, s.DocStatusID, ${cogsSel}, pt.PartyName, s.SaleNo, s.SaleDate, s.CreatedOn, s.DiscountAmt AS HD, s.SaleDiscount AS SD
      FROM dbo.Sale s LEFT JOIN dbo.Party pt ON pt.PartyID = s.PartyID WHERE s.SaleDate >= @a AND s.SaleDate < @b`)).recordset;
    const lines = (await p.request().input('a', sql.DateTime, a).input('b', sql.DateTime, b).query(`SELECT d.SaleID, d.Qty, ISNULL(d.Bonus,0) AS BN, d.Rate AS LR, d.Cost AS DC, d.Discount AS LD, ISNULL(i.PackQty,0) AS Pack,
      ISNULL(NULLIF(r.SaleRate,0), i.SaleRate) AS SR, ISNULL(NULLIF(r.PurchaseRate,0), i.PurchaseRate) AS PR, ISNULL(i.ItemName, '(item POS mein nahi #' + CONVERT(varchar(12), d.ItemID) + ')') AS NM
      FROM dbo.SaleDetail d JOIN dbo.Sale s ON s.SaleID = d.SaleID LEFT JOIN dbo.Items i ON i.ItemID = d.ItemID LEFT JOIN dbo.ItemBranchRate r ON r.ItemID = d.ItemID AND r.BranchID = 1
      WHERE s.SaleDate >= @a AND s.SaleDate < @b`)).recordset;
    const lBy = new Map(); for (const l of lines) { const k = Number(l.SaleID); if (!lBy.has(k)) lBy.set(k, []); lBy.get(k).push(l); }
    const RT = await retOf(p, a, b);
    let n = 0, total = 0, profit = 0, profitP = 0, fbN = 0, lnN = 0, rtN = 0, rtRs = 0, rtC = 0; const B = [], dbg = [];
    let sfK = 0, sfN = 0;   // v3.5
    for (const x of bills) {
      if (Number(x.DocStatusID) === 3) continue;
      if (SF_RX.test(String(x.PartyName || '').trim())) { sfK += Number(x.TotalSale) || 0; sfN++; continue; }   // v3.5: stock fraq bill = nafa nahi, alag (kami)
      if (SKIP_RX.test(String(x.PartyName || '').trim())) continue;
      const t = Number(x.TotalSale) || 0; n++; total += t;
      let lc = 0, lcP = 0, gross = 0; const L = [], low = [], free = [], zero = []; const LL = lBy.get(Number(x.SaleID)) || [];
      for (const l of LL) {
        const pk = Number(l.Pack) || 0, sr = Number(l.SR) || 0, q = Number(l.Qty) || 0, bn = Number(l.BN) || 0, lr = Number(l.LR) || 0, ref = Math.abs(lr) || sr;
        const pc = pieceCost(perPiece(l.PR, pk, sr), pk, sr), dc0 = Number(l.DC) || 0, fb = dc0 > 0 ? 0 : 1, pcP = fb ? pc : pieceCost(perPiece(dc0, pk, ref), pk, ref);
        lc += (q + bn) * pc; lcP += (q + bn) * pcP; gross += q * lr; lnN++; if (fb) fbN++;
        const nm = String(l.NM || '').trim().slice(0, 48);
        if (q > 0 && lr > 0 && (lr < pc - 0.005 || lr < pcP - 0.005)) low.push(nm); if (bn > 0) free.push(`${nm} ${r3(bn)}`); if (!pc && !pcP) zero.push(nm);
        if (withBills) L.push([nm, r3(q), r2(lr), r2(pc), r2(pcP), fb]);
      }
      const ro = RT.get(Number(x.SaleID)), rc = retCut(ro, gross - t), rcC = rc ? rc.c : 0, rcR = rc ? rc.R : 0;   // v3.4: bill ke andar wapsi
      if (rc) { rtN++; rtRs += rcR; rtC += rcC; if (withBills) for (const r of rc.L) L.push(['↩ ' + r[0], -r3(r[1]), r2(r[2]), r2(r[3]), r2(r[3]), 1]); }
      const cogs = Number(x.COGS) || 0, nf = cogs > 0 ? t - cogs : t - lc + rcC, np = cogs > 0 ? t - cogs : t - lcP + rcC; profit += nf; profitP += np;
      let why = '';
      if (nf < 0 || np < 0) {
        const w = [], d = gross - t - rcR, dsc = Number(x.HD) > 0 || Number(x.SD) > 0 ? ' (bill par)' : LL.some(l => String(l.LD || '').trim() && String(l.LD).trim() !== '0') ? ' (item par)' : '';
        if (!LL.length) w.push('items POS mein nahi mile');
        if (rc) w.push(`↩ bill ke andar wapsi ${rs(rcR)} (wapas aaye maal ka nafa minus)`);
        else if (ro && ro.R > 0) w.push(`↩ wapsi ${rs(ro.R)} juri hai`);
        if (t < 0 && !rc) w.push('↩ minus / wapsi bill');
        else if (d > 1) w.push(dsc ? `🏷 chhoot ${rs(d)}${dsc}` : `🏷 bill items se ${rs(d)} kam`);
        if (low.length) w.push(`🔻 khareed se kam rate: ${low.slice(0, 2).join(', ')}${low.length > 2 ? ` +${low.length - 2}` : ''}`);
        if (free.length) w.push(`🎁 muft: ${free.slice(0, 2).join(', ')}`);
        if (zero.length) w.push(`❔ khareed nahi: ${zero.slice(0, 2).join(', ')}`);
        why = w.join(' · ').slice(0, 220);
        if (withBills && dbg.length < 3 && (t < 0 || d > 1)) dbg.push(`#${String(x.SaleNo || x.SaleID).trim()} bill ${r2(t)} · items ${r2(gross)} · wapsi juri ${ro ? r2(ro.R) : 0}${rc ? ' (kati)' : ''} · HD ${Number(x.HD) || 0} · SD ${Number(x.SD) || 0} · lines ${LL.map(l => `[q ${l.Qty} bn ${l.BN} r ${l.LR} dc ${l.DC} pr ${l.PR} ld '${String(l.LD || '').trim()}']`).join(' ').slice(0, 400)}`);
      }
      if (withBills) { const w2 = x.CreatedOn || x.SaleDate; B.push([String(x.SaleNo || x.SaleID).trim(), w2 ? new Date(w2).getTime() : 0, String(x.PartyName || '').trim().slice(0, 40), r2(t), r2(nf), L, r2(np), why]); }
    }
    const SR = await sfRetOf(p, a, b);   // v3.5
    const out = { p: Math.round(profit * 100), pp: Math.round(profitP * 100), s: Math.round(total * 100), n, a: Date.now(),
      f: Math.round((sfK - SR.z) * 100), fk: Math.round(sfK * 100), fz: Math.round(SR.z * 100), fn: sfN + SR.n, ...(SR.ok ? {} : { fe: 1 }) };
    if (withBills) { out.B = B; const k = day + dbg.join('|'); if (dbg.length && pbDbg !== k && pbDbgN < 6) { pbDbg = k; pbDbgN++; for (const x2 of dbg) log(`💰 🔎 ${day} ghaata: ${x2}`); } }
    log(`💰 ${day}: nafa ${rs(profit)} · 📉 stock farq ${rs(sfK - SR.z)} (${sfN + SR.n} bill) · POS ke khareed se ${rs(profitP)} · ${n} bill · POS khareed khali ${fbN}/${lnN} line · ↩ andar wapsi ${rtN}/${RT.size} bill ${rs(rtRs)} (khareed +${rs(rtC)})`);
    return out;
  }
  async function pbBillsPut(day, B) {
    let j = JSON.stringify(B), cut = 0;
    if (j.length > 880000) { cut = 1; j = JSON.stringify(B.map(b => (b[4] < 0 ? b : b.slice(0, 5).concat([[]])))); }   // bari: sirf ghaate wale bills ke items
    if (j.length > 880000) { cut = 2; j = JSON.stringify(B.map(b => b.slice(0, 5).concat([[]]))); }
    await access.doc('pbBills-' + day).set({ d: day, j, n: B.length, cut, a: Date.now(), v: VER });
  }
  const pbBillsDel = async day => { try { await access.doc('pbBills-' + day).delete(); } catch {} };
  async function pbTick(t, cfg) {
    const ref = access.doc('profitBook');
    if (!pbHave) { const d = await ref.get(); pbHave = new Set(Object.keys((d.exists && (d.data() || {}).d) || {})); }
    const day = dayOf(t), after = t.getHours() >= PB_H;
    const put = async (dd, x) => { const { B, ...tot } = x; await ref.set({ d: { [dd]: tot }, h: PB_H, at: Date.now(), v: VER }, { merge: true }); pbHave.add(dd); if (B) await pbBillsPut(dd, B); else await pbBillsDel(dd); };
    const FV = (() => { try { return require('firebase-admin/firestore').FieldValue; } catch { return null; } })();
    const okDay = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
    // v3.2: app ne kisi din ke bills maange (reportConfig.pbReq {din: waqt}) — har chakkar 3 din tak, jawab = pbBills-<din>
    const rq = Object.entries((cfg && cfg.pbReq) || {}).filter(([k]) => okDay(k)).slice(0, 3);
    for (const [dd, at] of rq) {
      try { const x = await pbCalc(dd, true); await put(dd, x); log(`💰 ${dd} ke bills app ne maange — ${x.n} bill · nafa ${rs(x.p / 100)}`); }
      catch (e) { log(`💰 ${dd} ke bills nahi bane: ` + e.message); try { await access.doc('pbBills-' + dd).set({ d: dd, err: String(e.message || e).slice(0, 200), a: Date.now(), v: VER }); } catch {} }
      try { await access.doc('reportConfig').update(FV ? { ['pbReq.' + dd]: FV.delete() } : { ['pbReq.' + dd]: 0 }); } catch {}
      void at;
    }
    if (rq.length) return;
    // v3.2: '🔄 Sab din dobara' (reportConfig.pbAll = waqt) — sab din ka nafa dobara (item ka abhi ka rate), har chakkar ~20 s; haal profitBook.rd {at, left, n}
    const st = readSt();
    if (Number(cfg && cfg.pbAll) > (Number(st.pbAllAt) || 0)) {
      const days = []; let dd = after ? day : prevDay(day); for (let i = 0; i < PB_DAYS; i++) { days.push(dd); dd = prevDay(dd); }
      st.pbAllAt = Number(cfg.pbAll); st.pbRedo = days; saveSt(st); log(`💰 sab din dobara — ${days.length} din (app ka hukum)`);
      await ref.set({ rd: { at: Number(cfg.pbAll), left: days.length, n: days.length, st: 'wk' } }, { merge: true });
    }
    // v3.3 / v3.4 / v3.5: ek dafa khud (har naye pbV par) — sab 62 din dobara (POS ka khareed + wajah + har din ke bills pehle se = app mein kholte hi foran)
    { const s1 = readSt(); if (s1.pbV !== '3.5') { const days = []; let dd = after ? day : prevDay(day); for (let i = 0; i < PB_DAYS; i++) { days.push(dd); dd = prevDay(dd); }
      s1.pbV = '3.5'; s1.pbRedo = days; s1.pbAllAt = Date.now(); saveSt(s1); log(`💰 v3.5: sab ${days.length} din dobara (📉 stock fraq bill ka farq)`); await ref.set({ rd: { at: s1.pbAllAt, left: days.length, n: days.length, st: 'wk' } }, { merge: true }); } }
    const s0 = readSt();
    if (Array.isArray(s0.pbRedo) && s0.pbRedo.length) {
      const t0 = Date.now(), L = s0.pbRedo.slice(); let done = 0;
      while (L.length && Date.now() - t0 < 20000) { const d1 = L.shift(); if (okDay(d1)) { const x = await pbCalc(d1, true); await put(d1, x); done++; } }
      const s2 = readSt(); s2.pbRedo = L; saveSt(s2);
      await ref.set({ rd: { at: Number(s2.pbAllAt) || 0, left: L.length, n: PB_DAYS, st: L.length ? 'wk' : 'ok', done: L.length ? 0 : Date.now() } }, { merge: true });
      log(`💰 dobara: ${done} din bane · ${L.length} baqi`); return;
    }
    if (after && st.pbDay !== day) {
      const out = []; for (const dd of [day, prevDay(day), prevDay(prevDay(day))]) { const x = await pbCalc(dd, true); await put(dd, x); out.push(`${dd} ${rs(x.p / 100)}`); }
      { let od = day; for (let i = 0; i < PB_DAYS; i++) od = prevDay(od); for (let i = 0; i < 10; i++) { od = prevDay(od); await pbBillsDel(od); } }   // 62 din se purani bills docs saaf
      const s2 = readSt(); s2.pbDay = day; saveSt(s2); log(`💰 profit khata (7 bje): ${out.join(' · ')}`); return;
    }
    let dd = after ? day : prevDay(day);
    for (let i = 0; i < PB_DAYS; i++) { if (!pbHave.has(dd)) { const x = await pbCalc(dd, true); await put(dd, x); log(`💰 profit ${dd} (purana din): ${rs(x.p / 100)} · ${x.n} bill`); return; } dd = prevDay(dd); }
  }
  let busy = false, lastAlive = 0;
  async function tick() {
    if (busy) return; busy = true;
    const dog = setTimeout(() => { log('CHOWKIDAR: kaam 6 min se atka — script band, bat dobara chalayegi'); process.exit(4); }, 6 * 60000); dog.unref?.();   // v1.1
    try {
      const cfg = await cfgGet(), st = readSt(), t = now(), hm = `${pad2(t.getHours())}:${pad2(t.getMinutes())}`, day = dayOf(t);
      const due = (time, key, win = 3) => { const [h, m] = String(time || '').split(':').map(Number); if (!Number.isFinite(h)) return false; const d = new Date(t); d.setHours(h, m || 0, 0, 0); return hm >= `${pad2(h)}:${pad2(m || 0)}` && t.getTime() - d.getTime() < win * 3600e3 && st[key] !== day; };   // alert: 3 ghante; report (v1.1): usi din jab bhi chale (PC band / atka tha)
      // v1.3: ⏰ subah ki khatam-maal khabar (runAlert) BAND — malik ne kaha zaroorat nahi
      try { await hzPull(); } catch (e) { log('hazri: ' + e.message); }
      if (st.run && st.run.at) { const r0 = st.run; delete st.run; saveSt(st); try { await access.doc('reportWa').set({ err: 'Report atak gayi (PC dheera / POS ka sawal lamba) — dobara dabayein', errAt: Date.now() }, { merge: true }); } catch {} if (r0.why !== 'roz wali' || rzOn(cfg)) await waErr(`⚠️ Report (${r0.why || ''}) poori nahi hui — shop PC par ${Math.round((Date.now() - Number(r0.at)) / 60000)} min pehle shuru hui thi aur atak gayi (PC dheera / POS ka sawal lamba). Dobara "reports" likh kar dekhein; phir bhi na aaye to Settings → 🖥️ PC scripts ki screenshot bhejein.`); }
      if (Number(cfg.reportNow) > (st.reportNow || 0)) { st.reportNow = Number(cfg.reportNow); saveSt(st); { const o = String(cfg.waOnly || ''), c2 = ['d', 'l', 'p'].includes(o) ? { ...cfg, waOn: true, waD: o === 'd', waL: o === 'l', waP: o === 'p', waH: false } : o === 'all' ? { ...cfg, waOn: true, waD: true, waL: true, waP: true, waH: false } : cfg; WA_FOR = o && cfg.waFor ? String(cfg.waFor).replace(/\D/g, '') : ''; if (WA_FOR) c2.waP = false; if (o || cfg.waFor) { try { await access.doc('reportConfig').set({ waOnly: '', waFor: '' }, { merge: true }); } catch {} } if (o === 'h') await hzSend('maanga', true); else if (o === 'u') await udSend('maanga'); else if (o === 'k') await khSend('maanga'); else if (o === 'q') { try { await hrSend('maanga', true); } catch (e) { log('📸 ' + e.message); try { await access.doc('reportWa').set({ hErr: String((e && e.message) || e).slice(0, 200), hAt: Date.now() }, { merge: true }); } catch {} } } else { st.run = { at: Date.now(), why: o ? 'WhatsApp se' : 'app se' }; saveSt(st); const rd = /^\d{4}-\d{2}-\d{2}$/.test(String(cfg.reportDay || '')) && Number(cfg.rdAt) === Number(cfg.reportNow) ? String(cfg.reportDay) : day; try { await access.doc('reportWa').set({ run: Date.now(), runDay: rd }, { merge: true }); } catch {} try { await runReport(rd, c2, o ? 'WhatsApp se' : 'app se abhi'); } catch (e) { log('report masla: ' + e.message); try { await access.doc('reportWa').set({ err: String((e && e.message) || e).slice(0, 300), errAt: Date.now() }, { merge: true }); } catch {} await waErr('✕ Report nahi bani: ' + String((e && e.message) || e).slice(0, 300)); } delete st.run; saveSt(st); } WA_FOR = ''; } }
      else if (cfg.reportOn !== false && due(cfg.reportTime, 'reportDay', 24)) { st.reportDay = day; st.run = { at: Date.now(), why: 'roz wali' }; saveSt(st); try { await runReport(day, cfg, 'raat'); } catch (e) { log('report masla: ' + e.message); if (rzOn(cfg)) await waErr('✕ Roz wali report nahi bani: ' + String((e && e.message) || e).slice(0, 300)); } delete st.run; saveSt(st); }
      if (rzOn(cfg) && cfg.reportOn !== false && cfg.waOn !== false && cfg.waH !== false && hzRead() && due(cfg.hzTime || '10:00', 'hzDay', 3)) { st.hzDay = day; saveSt(st); await hzSend('subah', false); }
      if (rzOn(cfg) && cfg.reportOn !== false && cfg.waOn !== false && cfg.waU !== false && due(cfg.udTime || '10:00', 'udDay', 10)) { st.udDay = day; saveSt(st); await udSend('subah'); }
      { const hk = hrDue(cfg, t, readSt()); if (hk) { const s2 = readSt(); s2.hrKey = hk; saveSt(s2); try { await hrSend('har ghante', false); } catch (e) { log('📸 ghante ki tasveer: ' + e.message); try { await access.doc('reportWa').set({ hErr: String((e && e.message) || e).slice(0, 200), hAt: Date.now() }, { merge: true }); } catch {} } } }
      try { await pbTick(t, cfg); } catch (e) { log('💰 profit khata: ' + e.message); }   // v3.1 · v3.2 bill-wise + dobara
      if (Date.now() - lastAlive > 5 * 60000) { lastAlive = Date.now(); try { await access.doc('reportConfig').set({ alive: Date.now(), ver: VER }, { merge: true }); } catch {} }   // app: "PC zinda"
      onBeat?.();   // v1.1: dhadkan SIRF tab jab chakkar poora hua
    } catch (e) { log('masla: ' + e.message); if (e?.code === 16 || /UNAUTHENTICATED/.test(String(e?.message))) process.exit(1); }
    finally { clearTimeout(dog); busy = false; }
  }
  return { pbCalc, pbTick, buildAlert, buildReport, runAlert, runReport, tick, cfgGet, hzText, hzPull, hzSend, udCalc, udText, udSend, hrData, hrParts, hrSend, hrDue };
}

module.exports = { makeReporter, dailyOf, perPiece, pieceCost, isWs, larkaSplit, phone92, DEF };

if (require.main === module) {
  const hb = path.join(DIR, 'raat-report.alive'), beat = () => { try { fs.writeFileSync(hb, String(Date.now())); } catch {} }; beat();   // v1.1: har kamyab chakkar par (30 sec) — atke to doctor 3 min mein dobara
  const log = (...a) => { const line = `[${new Date().toLocaleTimeString()}] ` + a.join(' '); console.log(line); };
  const sql = require('mssql');
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore } = require('firebase-admin/firestore');
  const SQL_CONFIG = require('./sql-config.js'); SQL_CONFIG.options = { ...(SQL_CONFIG.options || {}), useUTC: false };
  if (!getApps().length) initializeApp({ credential: cert(require(path.join(DIR, 'firebase-key.json'))) });
  const biz = getFirestore().collection('businesses').doc(BUSINESS_ID);
  let pool = null; const getPool = async () => { if (pool && pool.connected) return pool; pool = await new sql.ConnectionPool({ requestTimeout: 120000, connectionTimeout: 15000, ...SQL_CONFIG }).connect(); return pool; };
  const PN = require('./pc-names.js'); PN.start(biz); const pcNames = () => PN.names(DIR);   // v2.3: naam NT-PRINT se
  const R = makeReporter({ getPool, sql, biz, log, pcNames, onBeat: beat });
  try { require('./mandi-wa.js').start({ DIR, biz, log }); } catch (e) { log('✕ mandi-wa shuru nahi hua: ' + e.message); }   // v3.7: 📈 mandi report -> malik ka WhatsApp
  const arg = process.argv;
  if (arg.includes('--report') || arg.includes('--alert')) {
    (async () => { const cfg = await R.cfgGet(); if (arg.includes('--alert')) await R.runAlert(cfg, 'test'); if (arg.includes('--report')) { const d = arg[arg.indexOf('--report') + 1]; await R.runReport(/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : dayOf(new Date()), cfg, 'test'); } process.exit(0); })()
      .catch(e => { console.error('Nahi hua:', e.message); process.exit(1); });
  } else {
    const lock = net.createServer();
    lock.once('error', () => { console.log('raat-report pehle se chal raha hai.'); process.exit(3); });
    lock.listen(LOCK_PORT, '127.0.0.1', async () => {
      try { await getPool(); } catch (e) { log('SQL se nahi jura: ' + e.message); process.exit(1); }
      log(`raat-report v${VER} chal raha hai (${os.hostname()}) — 🌙 raat ki report (⏰ khatam-maal khabar band)`);
      setTimeout(R.tick, 5000); setInterval(R.tick, 30000);
    });
  }
}
