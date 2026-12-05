// =========================================================
//  stock-ledger.js  v1.1 (2026-12-05: 🧮 GINTI ki line bhi — malik: 'jo Zeeshan ya Mithu ne gina hai wo bhi saath mein aaye': stockCount/c-<godam>-<item>.history
//    (aakhri 20 ginti) apne waqt par ledger ke andar [at, 0, 0, us waqt ka system, 'Ginti · naam · gina N · farq ±x', 'c'] — Bacha NAHI badalta; farq = gina − us waqt ka ledger bacha) · v1.0 (2026-12-05) — 📒 STOCK LEDGER (malik: "mujhe stock ledger chahiye — Noor Traders aur Godam 1 ka bhi · ek item ka
//    dono ka same time par · thermal + A4 · wahan se WhatsApp par one click par PDF")
//
//  SIRF PARHTI hai (POS mein kuch nahi likhti). Module — rate-change.js ke andar chalta hai (alag service nahi).
//  App ka hukum: stockLedReq/<id> { st 'new', at, by, i (ItemID), f, t ('YYYY-MM-DD'), b ('' = dukan + Godam 1, ya '1,2'), wa (1 = PDF malik ke WhatsApp par), nm }
//  Jawab usi doc mein: { st 'ok', j (JSON text), doneAt }  ya  { st 'err', err }   ·   wa: ws 'q' -> 'sent' / 'err' + we
//  Hisaab: dbo.StockLedger (ItemID, BranchID, LedgerDate, QtyIn, QtyOut + POS ke hawale wale khane — naam khud dhoondti hai).
//    Bacha (closing) = POS ka abhi ka stock (ItemBranchRate.CurrStock) − 'tak' ke BAAD ki harkat  -> hamesha POS ke stock se milta hai.
//    Opening = closing − is arsay ki harkat. `chk` = poore ledger ka jor − CurrStock (0 na ho = POS ka ledger aur stock alag — app batati hai).
//  Godam NAAM se (CLAUDE.md §4): dukan = naam mein 'noor' (godam nahi) · Godam 1 = naam mein 'godam' + '1'.
//  WhatsApp: PDF (pdf-lines) dukan ke Business number se SIRF malik ke number par (blueAccess/waParchi.prFrom[0]) — waOut 'rp-sl-<id>' (reply 'print' = thermal).
//  Khareed rate / nafa is mein KABHI nahi. AI nahi.
// =========================================================
const VER = '1.1', MAXR = 2500, WA_HOUR = 30;
const p2 = n => String(n).padStart(2, '0'), r3 = n => Math.round((Number(n) || 0) * 1000) / 1000;
const dayOk = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const dOf = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dmy = s => String(s).split('-').reverse().join('-');
const num = n => { n = r3(n); return Math.abs(n - Math.round(n)) < 0.0005 ? String(Math.round(n)) : String(n); };
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (/^92\d{10}$/.test(d)) d = '0' + d.slice(2); return /^03\d{9}$/.test(d) ? d : ''; };

// ---- POS ke khane (naam khud dhoondo — POS update se naam badal sakte hain) ----
const RX = {
  id: /^(stockledgerid|ledgerid|id|sno|srno)$/i,
  type: /^(doc(ument)?type(name)?|trans(action)?type(name)?|trantype|vouchertype|ledgertype|entrytype|type)$/i,
  typeId: /^(doc(ument)?typeid|trans(action)?typeid|vouchertypeid|ledgertypeid)$/i,
  no: /^(doc(ument)?(no|code|number)|refno|referenceno|billno|invoiceno|voucher(no|code)|trans(action)?no|saleno|purchaseno|transferno)$/i,
  desc: /^(remarks?|narration|description|details?|particulars?|notes?)$/i,
  party: /^partyid$/i,
};
const pickCol = (cols, rx) => cols.find(c => rx.test(c)) || '';
async function colsOf(pool, table) {
  const r = await pool.request().query(`SELECT COLUMN_NAME AS C FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = '${table}' ORDER BY ORDINAL_POSITION`);
  return r.recordset.map(x => String(x.C));
}
async function branchMap(pool) {   // pk-report jaisa
  const t = await pool.request().query(`SELECT TOP 1 c.TABLE_NAME AS T, n.COLUMN_NAME AS N FROM INFORMATION_SCHEMA.COLUMNS c
    JOIN INFORMATION_SCHEMA.COLUMNS n ON n.TABLE_NAME = c.TABLE_NAME WHERE c.COLUMN_NAME = 'BranchID' AND c.TABLE_NAME LIKE '%Branch%' AND n.COLUMN_NAME LIKE '%Name%' ORDER BY LEN(c.TABLE_NAME)`);
  if (!t.recordset.length) return {};
  const { T, N } = t.recordset[0];
  const r = await pool.request().query(`SELECT BranchID, [${N}] AS BranchName FROM dbo.[${T}]`);
  const m = {}; r.recordset.forEach(x => { m[Number(x.BranchID)] = String(x.BranchName || '').trim(); }); return m;
}
const isShop = n => /noor/i.test(n) && !/godam/i.test(n);
const isG1 = n => /godam/i.test(n) && /(^|[^0-9])1([^0-9]|$)/.test(n);
function defBranches(bm) {
  const ids = Object.keys(bm).map(Number), shop = ids.find(b => isShop(bm[b])), g1 = ids.find(b => isG1(bm[b]));
  const out = [shop, g1].filter(b => b != null);
  return out.length ? out : ids.slice(0, 2);
}
async function typeNames(pool, col) {   // DocTypeID jaisa number -> naam (jis table mein wohi khana + Name ho)
  if (!col) return null;
  try {
    const t = await pool.request().query(`SELECT TOP 1 c.TABLE_NAME AS T, n.COLUMN_NAME AS N FROM INFORMATION_SCHEMA.COLUMNS c
      JOIN INFORMATION_SCHEMA.COLUMNS n ON n.TABLE_NAME = c.TABLE_NAME WHERE c.COLUMN_NAME = '${col.replace(/'/g, '')}' AND c.TABLE_NAME <> 'StockLedger'
      AND (n.COLUMN_NAME LIKE '%Name%' OR n.COLUMN_NAME LIKE '%Title%') ORDER BY LEN(c.TABLE_NAME)`);
    if (!t.recordset.length) return null;
    const { T, N } = t.recordset[0];
    const r = await pool.request().query(`SELECT TOP 200 [${col}] AS K, [${N}] AS V FROM dbo.[${T}]`);
    const m = new Map(); r.recordset.forEach(x => m.set(String(x.K), String(x.V || '').trim())); return m;
  } catch { return null; }
}
// Tafseel: POS ka apna lafz + hamari saaf pehchan
function kindOf(txt, qi, qo) {
  const s = String(txt || '').toLowerCase();
  if (/return|wapsi|\bsr\b|\bsrv\b/.test(s)) return /purchase/.test(s) ? 'Purchase wapsi' : 'Wapsi';
  if (/transfer|\btn\b|\bst\b/.test(s)) return qi > 0 ? 'Transfer aaya' : 'Transfer gaya';
  if (/purchase|\bpi\b|\bpv\b|\bgrn\b/.test(s)) return 'Purchase';
  if (/adjust|farq|fraq|opening/.test(s)) return /opening/.test(s) ? 'Opening' : 'Stock farq';
  if (/sale|\bsi\b|\bsjv\b|invoice/.test(s)) return 'Sale';
  return qi > 0 && !qo ? 'Aaya' : qo > 0 && !qi ? 'Gaya' : 'Harkat';
}
function tafseel(r, M, tn, pn) {
  const v = k => (k && r[k] != null ? String(r[k]).trim() : '');
  let ty = v(M.type); if (!ty && M.typeId) ty = (tn && tn.get(v(M.typeId))) || '';
  const no = v(M.no), ds = v(M.desc), pt = M.party && pn ? (pn.get(v(M.party)) || '') : '';
  const qi = Number(r.QtyIn) || 0, qo = Number(r.QtyOut) || 0;
  const k = kindOf([ty, no, ds].join(' '), qi, qo);
  const bits = [k]; if (no) bits.push('#' + no); else if (ty && !new RegExp(k.split(' ')[0], 'i').test(ty)) bits.push(ty);
  if (pt) bits.push(pt); if (ds && ds.toLowerCase() !== ty.toLowerCase() && !bits.join(' ').toLowerCase().includes(ds.toLowerCase())) bits.push(ds);
  return bits.join(' · ').replace(/\s+/g, ' ').slice(0, 90);
}

async function build(pool, sql, q, X = {}) {
  const id = parseInt(q.i, 10); if (!(id > 0)) throw Error('Item nahi chuna');
  const today = dk(new Date());
  let f = dayOk(q.f) ? q.f : today, t = dayOk(q.t) ? q.t : today; if (f > t) [f, t] = [t, f];
  const from = dOf(f), toX = dOf(t); toX.setDate(toX.getDate() + 1);
  const it = (await pool.request().input('id', sql.Int, id).query(`SELECT ItemID, ItemName, LTRIM(RTRIM(ISNULL(ItemCode, ''))) AS Code, ISNULL(PackQty, 0) AS PackQty, QtyName, PackQtyName FROM dbo.Items WHERE ItemID = @id`)).recordset[0];
  if (!it) throw Error('Yeh item POS mein nahi mila');
  const bm = await branchMap(pool); if (!Object.keys(bm).length) throw Error('POS mein branch list nahi mili');
  let want = String(q.b || '').split(',').map(x => parseInt(x, 10)).filter(b => b > 0 && bm[b] != null);
  if (!want.length) want = defBranches(bm);
  want = [...new Set(want)].slice(0, 4);
  const cols = await colsOf(pool, 'StockLedger'); if (!cols.length) throw Error('POS mein StockLedger table nahi mila');
  const M = { id: pickCol(cols, RX.id), type: pickCol(cols, RX.type), typeId: pickCol(cols, RX.typeId), no: pickCol(cols, RX.no), desc: pickCol(cols, RX.desc), party: pickCol(cols, RX.party) };
  const tn = await typeNames(pool, M.typeId);
  let pn = null;
  const br = [];
  for (const b of want) {
    const R = () => pool.request().input('id', sql.Int, id).input('b', sql.Int, b).input('f', sql.DateTime, from).input('t', sql.DateTime, toX);
    const cur = Number((await R().query(`SELECT ISNULL(CurrStock, 0) AS S FROM dbo.ItemBranchRate WHERE ItemID = @id AND BranchID = @b`)).recordset[0]?.S) || 0;
    const a = (await R().query(`SELECT
        ISNULL(SUM(CASE WHEN LedgerDate >= @t THEN ISNULL(QtyIn, 0) - ISNULL(QtyOut, 0) END), 0) AS aft,
        ISNULL(SUM(CASE WHEN LedgerDate >= @f AND LedgerDate < @t THEN ISNULL(QtyIn, 0) END), 0) AS qi,
        ISNULL(SUM(CASE WHEN LedgerDate >= @f AND LedgerDate < @t THEN ISNULL(QtyOut, 0) END), 0) AS qo,
        ISNULL(SUM(CASE WHEN LedgerDate >= @f AND LedgerDate < @t THEN 1 ELSE 0 END), 0) AS n,
        ISNULL(SUM(ISNULL(QtyIn, 0) - ISNULL(QtyOut, 0)), 0) AS allNet
      FROM dbo.StockLedger WHERE ItemID = @id AND BranchID = @b`)).recordset[0] || {};
    const close = r3(cur - Number(a.aft || 0)), qi = r3(a.qi), qo = r3(a.qo), open = r3(close - qi + qo);
    const rs = (await R().query(`SELECT TOP ${MAXR + 1} * FROM dbo.StockLedger WHERE ItemID = @id AND BranchID = @b AND LedgerDate >= @f AND LedgerDate < @t ORDER BY LedgerDate${M.id ? `, [${M.id}]` : ''}`)).recordset;
    const cap = rs.length > MAXR; if (cap) rs.length = MAXR;
    if (M.party && !pn && rs.some(r => r[M.party] != null)) {
      try { pn = new Map(); (await pool.request().query(`SELECT PartyID, PartyName FROM dbo.Party`)).recordset.forEach(x => pn.set(String(x.PartyID), String(x.PartyName || '').trim())); } catch { pn = null; }
    }
    // 🧮 v1.1: larkon ki ginti (stockCount history) — apne waqt par, bacha nahi badalta
    let cnt = [];
    if (X.counts) { try { cnt = (await X.counts(b, id) || []).map(h => ({ at: Number(h && h.at) || 0, t: Number(h && h.total), n: String((h && h.n) || '').trim().slice(0, 24) })).filter(h => h.at >= from.getTime() && h.at < toX.getTime() && Number.isFinite(h.t)).sort((a, c) => a.at - c.at); } catch { cnt = []; } }
    let bal = open, ci = 0; const rows = [];
    const putCnt = upTo => { while (ci < cnt.length && cnt[ci].at < upTo) { const h = cnt[ci++], f = r3(h.t - bal); rows.push([h.at, 0, 0, bal, `Ginti${h.n ? ' · ' + h.n : ''} · gina ${num(h.t)} · ${Math.abs(f) < 0.0005 ? 'barabar' : 'farq ' + (f > 0 ? '+' : '-') + num(Math.abs(f))}`, 'c']); } };
    for (const r of rs) {
      const i = Number(r.QtyIn) || 0, o = Number(r.QtyOut) || 0; if (Math.abs(i) < 0.0005 && Math.abs(o) < 0.0005) continue;
      const at = r.LedgerDate instanceof Date ? r.LedgerDate.getTime() : Date.parse(r.LedgerDate) || 0;
      putCnt(at);
      bal = r3(bal + i - o);
      rows.push([at, r3(i), r3(o), bal, tafseel(r, M, tn, pn)]);
    }
    if (!cap) putCnt(Infinity);
    br.push({ id: b, name: bm[b], cur: r3(cur), open, in: qi, out: qo, close, n: Number(a.n) || 0, cap: cap ? 1 : 0, chk: r3(Number(a.allNet || 0) - cur), rows });
  }
  return { v: VER, at: Date.now(), f, t, item: { i: String(it.ItemID), n: String(it.ItemName || '').trim(), c: String(it.Code || ''), pk: Number(it.PackQty) || 0, u: String(it.QtyName || 'Pcs').trim() || 'Pcs', cu: String(it.PackQtyName || 'Ctn').trim() || 'Ctn' },
    br, all: Object.keys(bm).map(Number).filter(b => b > 0).map(b => ({ id: b, name: bm[b] })), cols: cols.slice(0, 40), map: M };
}

// ---- PDF + likhai (WhatsApp / thermal) ----
const tm = at => { const d = new Date(at); let h = d.getHours(); const a = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${p2(d.getDate())}-${p2(d.getMonth() + 1)} ${h}:${p2(d.getMinutes())}${a}`; };
function pdfOf(D, PL) {
  const blocks = [];
  for (const b of D.br) {
    blocks.push({ h: `${b.name}   -   Opening ${num(b.open)}   Aaya ${num(b.in)}   Gaya ${num(b.out)}   Bacha ${num(b.close)} ${D.item.u}` });
    const rows = [['', 'Opening (pehle ka bacha)', '', '', num(b.open)], ...b.rows.map(r => r[5] === 'c' ? [tm(r[0]), r[4] + ' (system ' + num(r[3]) + ')', '', '', ''] : [tm(r[0]), r[4], r[1] ? num(r[1]) : '', r[2] ? num(r[2]) : '', num(r[3])]), ['', 'KUL / BACHA', num(b.in), num(b.out), num(b.close)]];
    blocks.push({ cols: [{ h: 'Tareekh', w: 14 }, { h: 'Tafseel', w: 40 }, { h: 'Aaya', w: 9, r: 1 }, { h: 'Gaya', w: 9, r: 1 }, { h: 'Bacha', w: 10, r: 1 }], rows, bold: i => i === 0 || i === rows.length - 1 || (b.rows[i - 1] && b.rows[i - 1][5] === 'c') });
    if (b.cap) blocks.push({ t: `(sirf pehli ${MAXR} lines — tareekh kam karein)` });
  }
  return PL.make({ title: 'NOOR TRADERS - STOCK LEDGER', sub: [`Item: ${D.item.n}${D.item.c ? '  (' + D.item.c + ')' : ''}`, `Tareekh: ${dmy(D.f)} se ${dmy(D.t)}   -   bani: ${tm(D.at)}`], blocks, foot: ['Bacha = POS ka stock. Tadad ' + D.item.u + ' mein.'] });
}
const capTxt = D => [`📒 *Stock ledger* · ${D.item.n}`, `📅 ${dmy(D.f)} se ${dmy(D.t)}`, ...D.br.map(b => `🏬 ${b.name}: pehle ${num(b.open)} · aaya ${num(b.in)} · gaya ${num(b.out)} · *bacha ${num(b.close)}*`)].join('\n');
function slipTxt(D) {
  const L = [`*STOCK LEDGER*`, D.item.n, `${dmy(D.f)} se ${dmy(D.t)}`];
  for (const b of D.br) {
    L.push('', `*${b.name}*`, `Opening: ${num(b.open)}`);
    for (const r of b.rows.slice(-150)) { if (r[5] === 'c') { L.push(`${tm(r[0])} ${String(r[4]).slice(0, 44)}`); continue; } L.push(`${tm(r[0])} ${String(r[4]).slice(0, 22)}`, `   ${r[1] ? '+' + num(r[1]) : '-' + num(r[2])}  = ${num(r[3])}`); }
    L.push(`Aaya ${num(b.in)} · Gaya ${num(b.out)}`, `*Bacha: ${num(b.close)} ${D.item.u}*`);
  }
  return L.join('\n');
}

function start({ db, sql, SQL_CONFIG, log }) {
  const base = db.collection('businesses').doc('noor-traders'), Q = base.collection('stockLedReq'), WQ = base.collection('waOut'), BA = base.collection('blueAccess');
  let PL = null; try { PL = require('./pdf-lines.js'); } catch (e) { log('📒 pdf-lines nahi: ' + e.message); }
  const busy = new Set(), waAt = [];
  async function one(id, q) {
    if (busy.has(id)) return; busy.add(id);
    let pool;
    try {
      if (Date.now() - (Number(q.at) || 0) > 10 * 60000) { await Q.doc(id).set({ st: 'err', err: 'Hukum purana ho gaya — dobara dabayein', doneAt: Date.now() }, { merge: true }); return; }
      const t0 = Date.now();
      pool = await new sql.ConnectionPool(SQL_CONFIG).connect();
      const D = await build(pool, sql, q, { counts: async (b, id2) => { const s = await base.collection('stockCount').doc(`c-${b}-${id2}`).get(); return s.exists && Array.isArray(s.data().history) ? s.data().history : []; } });
      const j = JSON.stringify(D); if (j.length > 850000) throw Error('Ledger bohat lamba hai — tareekh kam karein');
      const up = { st: 'ok', j, doneAt: Date.now(), err: '' };
      if (Number(q.wa) === 1) {
        const now = Date.now(); while (waAt.length && now - waAt[0] > 3600000) waAt.shift();
        let to = ''; try { const w = (await BA.doc('waParchi').get()).data() || {}; to = Array.isArray(w.prFrom) && w.prFrom.length ? normPh(w.prFrom[0]) : ''; } catch {}
        if (!to) { up.ws = 'err'; up.we = 'Malik ka number set nahi (WhatsApp Parchi setting)'; }
        else if (waAt.length >= WA_HOUR) { up.ws = 'err'; up.we = 'Ek ghante ki hadd — thori der baad'; }
        else if (!PL) { up.ws = 'err'; up.we = 'PC par PDF ka hissa nahi mila'; }
        else {
          const pdf = pdfOf(D, PL), fn = `Stock-ledger-${D.item.n.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 40)}-${D.t}.pdf`;
          if (pdf.length > 700000) throw Error('PDF bohat bari — tareekh kam karein');
          await WQ.doc('rp-sl-' + id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: 'rp-sl-' + id, txt: capTxt(D), pt: slipTxt(D), doc: pdf, fn });
          waAt.push(now); up.ws = 'q'; watchWa(id);
        }
      }
      await Q.doc(id).set(up, { merge: true });
      log(`📒 ${D.item.n} · ${D.br.map(b => b.name + ' ' + b.rows.length).join(' · ')} · ${D.f}..${D.t} · ${Date.now() - t0} ms${up.ws ? ' · 📲 ' + up.ws : ''}`);
    } catch (e) {
      log('📒 ❌ ' + (e.message || e));
      await Q.doc(id).set({ st: 'err', err: String(e.message || e).slice(0, 240), doneAt: Date.now() }, { merge: true }).catch(() => {});
    } finally { try { await pool?.close(); } catch {} busy.delete(id); }
  }
  function watchWa(id) {   // waOut ka nateeja hukum ke doc mein (app ⏳ -> ✅ / ✕) — 3 min tak
    let n = 0; const iv = setInterval(async () => {
      if (++n > 36) { clearInterval(iv); return; }
      try { const s = await WQ.doc('rp-sl-' + id).get(), d = s.exists ? s.data() : null, st = d && String(d.st || '');
        if (st && st !== 'new') { clearInterval(iv); await Q.doc(id).set({ ws: st === 'sent' ? 'sent' : 'err', we: st === 'sent' ? '' : String(d.why || d.err || st).slice(0, 120) }, { merge: true }); } } catch {}
    }, 5000);
  }
  const scan = async () => { try { const s = await Q.where('st', '==', 'new').limit(10).get(); s.forEach(d => one(d.id, d.data() || {})); } catch (e) { log('📒 poll: ' + (e.message || e)); } };
  let un = null;
  const listen = () => { try { un && un(); } catch {} try { un = Q.where('st', '==', 'new').onSnapshot(s => s.docChanges().forEach(c => { if (c.type !== 'removed') one(c.doc.id, c.doc.data() || {}); }), e => { log('📒 listener: ' + (e.message || e)); setTimeout(listen, 30000); }); } catch (e) { log('📒 listen: ' + e.message); } };
  listen(); setInterval(scan, 30000);   // listener chup ho tab bhi (qaida: queue = onSnapshot + poll)
  const clean = async () => { try { const s = await Q.where('at', '<', Date.now() - 36 * 3600000).limit(60).get(); const b = db.batch(); s.forEach(d => b.delete(d.ref)); if (!s.empty) await b.commit(); } catch {} };
  setTimeout(clean, 60000); setInterval(clean, 6 * 3600000);
  log(`📒 stock-ledger v${VER} tayyar (app ka hukum: stockLedReq)`);
}
module.exports = { start, VER, _t: { build, kindOf, tafseel, defBranches, pdfOf, capTxt, slipTxt, num, RX, pickCol } };
