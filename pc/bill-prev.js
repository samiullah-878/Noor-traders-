// =========================================================
//  v1.1: ginti mein wholesale likhi hui lines bhi · dohri line sirf wohi godam
//  bill-prev.js  v1.0 (2026-12-28) — 🧾 KHULE purchase bill ki har line ka PICHHLA khareed / wholesale rate (app v2.602.0: shak wali line laal)
//  Malik (28 Dec): "bill checking ka kaam mere liye asaan ho aur main jaldi se kar sakoon" -> app 20 line mein se sirf shak wali dikhaye.
//  Bana hua bill kholo to POS ka 'abhi ka rate' USI bill ka hota hai — pichhla rate sirf PC jaanta hai.
//  Module rate-change.js ke andar (naya process nahi). SIRF SELECT — POS mein kuch nahi likhta.
//  Pichhla = us item ki sab se qareebi PEHLI khareed (PurchaseID chhota, cancel nahi, rate > 0) — purchase-parchi.js wala hi qaida.
//  Likhta hai: posStats/billPrev { j: JSON {"<PurchaseID>": [[itemId, rate fi piece, W ctn÷pack, W piece, kitne din pehle], …]}, n, at, v }
//    sirf un-posted (DocStatusID 1) bill, 60 din, naye pehle 300. Kuch na badle to likhta bhi nahi.
//  Log mein sirf GINTI (naam / raqam nahi): 60 din ke bill par kaun sa qaida kitni line laal karta — hadd isi se tay hoti hai. AI nahi.
// =========================================================
const VER = '1.1', HIST = 400, DAYS = 60, MAX = 300;
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
let COLS = null, lastJ = '', statDay = '';

async function wCols(pool) {   // PurchaseDetail mein W ke khane hain? (na hon = sirf khareed) — pehle jaancho, phir maango
  if (COLS) return COLS;
  const have = new Set((await pool.request().query(`SELECT COLUMN_NAME AS N FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'PurchaseDetail'`)).recordset.map(x => String(x.N).toLowerCase()));
  const f = (n, a) => have.has(n.toLowerCase()) ? `CAST(ISNULL(d.[${n}], 0) AS FLOAT) AS ${a}` : `CAST(0 AS FLOAT) AS ${a}`;
  COLS = [f('SaleRate3', 'W'), f('SaleRateSize', 'WS'), f('SaleRate', 'SR'), f('SaleRate2', 'SR2'), f('GBranchID', 'G')].join(', ');
  return COLS;
}
// rows = [{K, I, B, R, Q, W, WS, SR, SR2, S, D}] (cancel nahi) -> {map, bills, stat}
function plan(rows, now = Date.now()) {
  const by = new Map(), bl = new Map();
  for (const x of rows) {
    const i = String(x.I); if (!by.has(i)) by.set(i, []); by.get(i).push(x);
    const b = Number(x.B); if (!bl.has(b)) bl.set(b, { s: Number(x.S) || 1, d: new Date(x.D).getTime(), L: [] }); bl.get(b).L.push(x);
  }
  for (const L of by.values()) L.sort((a, b) => Number(a.B) - Number(b.B) || Number(a.K) - Number(b.K));
  const prevOf = x => { const L = by.get(String(x.I)); let p = null; for (const y of L) { if (Number(y.B) >= Number(x.B)) break; if (Number(y.R) > 0) p = y; } return p; };
  const cut = now - DAYS * 864e5, map = {}, stat = { bill: 0, line: 0, wKam: 0, rKam: 0, wahi: 0, gira: 0, bara: 0, dohri: 0, kam3: 0, ek: 0, laal: 0, saaf: 0, w: 0, pw: 0, sr: 0, up1: 0 };
  for (const [id, b] of [...bl].filter(([, b]) => b.d >= cut).sort((a, c) => c[0] - a[0])) {
    const out = [], seen = new Set(); let red = 0; stat.bill++;
    for (const x of b.L) {
      const c = Number(x.R) || 0, p = prevOf(x), pr = p ? Number(p.R) || 0 : 0, w = Number(x.WS) || Number(x.W) || 0, pw = p ? Number(p.WS) || Number(p.W) || 0 : 0, sr = Number(x.SR2) || Number(x.SR) || 0;
      stat.line++;
      let bad = 0; if (w > 0) stat.w++; if (pw > 0) stat.pw++; if (sr > 0) stat.sr++; if (w > 0 && c > 0 && w < c * 1.005) stat.up1++;
      if (w > 0 && c > 0 && w < c - 0.005) { stat.wKam++; bad = 1; }
      if (sr > 0 && c > 0 && sr < c - 0.005) { stat.rKam++; bad = 1; }
      if (pr > 0 && c > pr * 1.0005) { if (c >= pr * 1.03) stat.kam3++; else if (c >= pr * 1.01) stat.ek++; }
      if (pr > 0 && c >= pr * 1.03 && pw > 0 && Math.abs(w - pw) < 0.01) { stat.wahi++; bad = 1; }
      if (pr > 0 && c <= pr * 0.9) { stat.gira++; bad = 1; }
      if (pr > 0 && c >= pr * 1.25) { stat.bara++; bad = 1; }
      const k = x.I + '|' + r2(c) + '|' + (x.G || 0); if (seen.has(k)) { stat.dohri++; bad = 1; } seen.add(k);
      red += bad;
      if (b.s === 1 && pr > 0) out.push([Number(x.I), r2(pr), r2(p.W), r2(p.WS), Math.max(0, Math.round((b.d - new Date(p.D).getTime()) / 864e5))]);
    }
    stat.laal += red; if (!red) stat.saaf++;
    if (b.s === 1 && Object.keys(map).length < MAX) map[id] = out;
  }
  return { map, stat };
}
async function run(pool, sql, col, log) {
  const a = new Date(); a.setDate(a.getDate() - HIST);
  const c = await wCols(pool);
  const rows = (await pool.request().input('a', sql.DateTime, a).query(`SELECT d.PurchaseDetailID AS K, d.ItemID AS I, d.PurchaseID AS B, CAST(ISNULL(d.Rate, 0) AS FLOAT) AS R, ${c},
      ISNULL(h.DocStatusID, 1) AS S, h.PurchaseDate AS D
    FROM dbo.PurchaseDetail d JOIN dbo.Purchase h ON h.PurchaseID = d.PurchaseID WHERE h.PurchaseDate >= @a AND ISNULL(h.DocStatusID, 0) <> 3`)).recordset;
  const { map, stat } = plan(rows), j = JSON.stringify(map), n = Object.keys(map).length;
  if (j !== lastJ) { await col.doc('billPrev').set({ j, n, at: Date.now(), v: VER }); lastJ = j; log(`🧾 pichhla rate: ${n} khule bill (${Math.round(j.length / 1024)} KB)`); }
  const day = new Date().toDateString();
  if (statDay !== day) {
    statDay = day;
    log(`🧾 shak ki ginti (${DAYS} din): ${stat.bill} bill, ${stat.line} line · W khareed se kam ${stat.wKam} · parchoon khareed se kam ${stat.rKam} · khareed 3%+ barhi W wahi ${stat.wahi} · 10%+ giri ${stat.gira} · 25%+ barhi ${stat.bara} · dohri line ${stat.dohri} · kul laal ${stat.laal} · bina laal bill ${stat.saaf} · (3%+ barhi ${stat.kam3}, 1-3% barhi ${stat.ek}) · W likha ${stat.w}, pichhla W ${stat.pw}, parchoon likha ${stat.sr}, W nafa 0.5% se kam ${stat.up1}`);
  }
}
module.exports = { run, plan, VER };
