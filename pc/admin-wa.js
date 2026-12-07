// =========================================================
//  admin-wa.js  v1.0 (2026-12-07, app v2.451.0) — 🔐 ADMIN ID SE POS MEIN KOI BHI KAAM = MALIK KO WHATSAPP
//  malik: "meri admin ki id se agar kuch bhi kaam ho — delete ho ya kuch changes, koi voucher, admin ki id se koi bhi kaam ho mujhe WhatsApp par message"
//    + "POS ka login" (Blue Khata app ka nahi).
//  Module — rate-change.js ke andar chalta hai (alag service nahi). SIRF PARHTA hai (POS mein kuch nahi likhta). AI NAHI.
//  Kaun 'admin': blueAccess/adminWa.u [login / naam, chhote harf] (malik, app Settings → 🖥️ PC scripts → 🔐) · khali = POS ke Users jin ka naam 'admin' se shuru.
//    dbo.Users se SIRF naam ke khane (UserName / LoginName / FullName / Name) — password wala koi khana kabhi SELECT nahi.
//  Kya dekhta hai (jo table maujood ho + us mein SystemNotes / SystemNote ho): Sale · Purchase · SaleReturn · Voucher · StockTransfer · Adjustment · Items · Party · Account.
//    Naye doc (PK > pichhla) + badle doc (har *On khana — UpdatedOn / PostedOn … — pichhle waqt ke baad, sirf aakhri 20,000 PK mein = halka).
//    Kis ne: SystemNotes ki AAKHRI likhai '… By:<login> On:<waqt> at PC:<host>' (POS ki apni) · na ho = *By khana (user id) — magar khali notes + user 1
//    (hamari scripts bhi user 1 'Administrator' se likhti hain) = chup. Hamari scripts ki likhai (Blue Khata / (stock … / [app: …) = KABHI paigham nahi.
//  🗑 Mitana: admin ke chhue doc (3 din, 2000 tak) har 3 min dekhe — POS se gayab = '🗑 Mita diya' (kis ne mitaya POS nahi likhta — saaf likha jata hai).
//  Paigham: 20 s (ya 15 kaam) ki qataar ka EK paigham → waOut 'rp-ad-<waqt>' {kind 'rem', to = blueAccess/waParchi.prFrom[0] = SIRF malik}; din mein 80 tak.
//    Pehli dafa / lamba band = sirf ABHI se (purane kaam ka sailaab nahi). Haal blueAccess/adminWaSt. Setting adminWa.on false = sirf ginti, paigham nahi.
// =========================================================
const fs = require('fs');
const path = require('path');

const VER = '1.0';
const POLL = +process.env.AWP || 20000, DEL_MS = +process.env.AWD || 3 * 60000, BATCH_MS = +process.env.AWB || 20000, BATCH_MAX = 15, DAY_MAX = 80, KEEP = 3 * 86400000, TOUCH_MAX = 2000, PK_WIN = 20000;
const FILE = path.join(__dirname, 'admin-wa.json');
const TABLES = [
  { t: 'Sale', nm: 'Bill', no: ['SaleNo'], amt: ['TotalSale', 'NetAmount'] },
  { t: 'Purchase', nm: 'Purchase', no: ['PurchaseNo', 'BillNo'], sub: 'pur' },
  { t: 'SaleReturn', nm: 'Wapsi', no: ['SaleReturnNo', 'ReturnNo'], amt: ['TotalReturn', 'NetAmount', 'TotalAmount', 'TotalSale', 'Amount'] },
  { t: 'Voucher', nm: 'Voucher', no: ['VoucherCode', 'VoucherNo'], sub: 'vch' },
  { t: 'StockTransfer', nm: 'Transfer', no: ['TransferNo', 'StockTransferNo'] },
  { t: 'Adjustment', nm: 'Adjustment', no: ['AdjustmentNo'] },
  { t: 'Items', nm: 'Item', no: ['ItemName'] },
  { t: 'Party', nm: 'Party', no: ['PartyName'] },
  { t: 'Account', nm: 'Account', no: ['AccountName', 'AccountTitle'] },
];
const OURS = /blue\s*khata|\(stock|\[app:|khata-sync/i;
const ACT_PC = /([^\r\n]*?)(?:\bBy\s*:\s*([^\r\n]*?)\s+)On\s*:\s*([^\r\n]*?)\s+at\s*PC\s*:\s*([A-Za-z0-9_.-]+)/gi;   // post-pc jaisa (ek line mein kai bhi)
const ACT_1 = /^(.*?)\bBy\s*:\s*(.*?)\s+On\s*:\s*(.*?)\s*(?:[(\[].*)?$/i;
const p2 = n => String(n).padStart(2, '0');
const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const tm = d => { if (!(d instanceof Date) || isNaN(d)) return ''; let h = d.getHours(); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return `${h}:${p2(d.getMinutes())} ${ap}`; };
const low = s => String(s || '').trim().toLowerCase();
const fmt = n => { const v = Math.round((Number(n) || 0) * 100) / 100; return v.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (/^92\d{10}$/.test(d)) d = '0' + d.slice(2); return /^03\d{9}$/.test(d) ? d : ''; };
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// SystemNotes -> lines (\n / '>>' se) -> har line ki likhai [{a: kaam, by, on, pc, line, i: line ka number}]
function linesOf(sn) { return String(sn || '').split(/\r?\n|>>/).map(x => x.trim()).filter(Boolean); }
function acts(sn) {
  const out = [], L = linesOf(sn);
  L.forEach((ln, i) => {
    const ms = [...ln.matchAll(ACT_PC)];
    if (ms.length) for (const m of ms) out.push({ a: String(m[1] || '').replace(/^[\s,;.:-]+/, '').trim(), by: String(m[2] || '').trim(), on: String(m[3] || '').trim(), pc: String(m[4] || '').trim().toUpperCase(), line: ln, i });
    else { const m = ln.match(ACT_1); if (m) out.push({ a: String(m[1] || '').trim(), by: String(m[2] || '').trim(), on: String(m[3] || '').trim(), pc: '', line: ln, i }); }
  });
  return out;
}
// 'On:' ki likhai (m/d ya d/m) -> ms ki list (dono shakal) — waqt milane ke liye
function onMs(on) {
  const m = String(on || '').match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i); if (!m) return [];
  let y = +m[3]; if (y < 100) y += 2000; let h = +m[4]; const ap = (m[7] || '').toUpperCase(); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
  const a = +m[1], b = +m[2], out = [];
  if (a <= 12) out.push(new Date(y, a - 1, b, h, +m[5], +(m[6] || 0)).getTime());
  if (b <= 12 && a !== b) out.push(new Date(y, b - 1, a, h, +m[5], +(m[6] || 0)).getTime());
  return out;
}
function label(a, col, st) {
  if (Number(st) === 3) return '⛔ Cancel';
  const x = low(a);
  if (x) {
    if (/cancel|reject/.test(x)) return '⛔ Cancel';
    if (/un\s*-?\s*post/.test(x)) return '↩ Un-post';
    if (/delet|remov/.test(x)) return '🗑 Delete';
    if (/post|receiv|cash|approv/.test(x)) return '📌 Post';
    if (/modif|edit|updat|chang/.test(x)) return '✏️ Edit';
    if (/creat|add|new|insert/.test(x)) return /print/.test(x) ? '➕ Naya + 🖨' : '➕ Naya';
    if (/print/.test(x)) return '🖨 Print';
    return clip(a, 18);
  }
  const c = low(col);
  if (c.startsWith('created')) return '➕ Naya';
  if (c.startsWith('updated') || c.startsWith('modified')) return '✏️ Edit';
  if (c.startsWith('posted')) return '📌 Post';
  if (c.startsWith('cancel')) return '⛔ Cancel';
  return clip(col.replace(/By$/i, ''), 14);
}
// SN ki 'On:' likhai se waqt ('12/7/2026 11:05:12 PM' -> '11:05 pm') — na bane to null
function snTime(on) { const m = String(on || '').match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([AP]M)?/i); if (!m) return ''; let h = +m[1]; const ap = m[3] ? m[3].toLowerCase() : (h < 12 ? 'am' : 'pm'); if (!m[3]) h = h % 12 || 12; return `${h}:${m[2]} ${ap}`; }

// ek row -> kaam (ya null). admin = { ids:Set, names:Set, nameOf }
function judge(row, T, admin) {
  const sn = String(row.SN || ''), L = linesOf(sn), A = acts(sn), last = A.length ? A[A.length - 1] : null;
  const w = row.W instanceof Date ? row.W.getTime() : 0;
  if (last) {
    if (OURS.test(last.line)) return null;                                     // hamari script ki likhai
    if (L.slice(last.i + 1).some(x => OURS.test(x))) return null;              // us ke baad hamari script ne likha (rate-lagao 'Modified via Blue Khata')
    const by = low(last.by).replace(/\s*\(.*$/, '');
    if (!admin.names.has(by)) return null;
    const ms = onMs(last.on);
    if (ms.length && w && !ms.some(x => Math.abs(x - w) < 20 * 60000)) return null;   // purani likhai (row kisi aur wajah se badla)
    return { lab: label(last.a, '', row.ST), by: last.by.replace(/\s*\(.*$/, ''), pc: last.pc, t: snTime(last.on) || tm(row.W), src: 'sn', key: last.line };
  }
  if (OURS.test(sn)) return null;
  const uid = Number(row.U) || 0;                                               // notes mein likhai nahi — *By khana
  if (!uid || !admin.ids.has(uid)) return null;
  if (uid === 1 && !sn.trim()) return null;                                     // user 1 = hamari scripts bhi — khali notes par shak = chup
  return { lab: label('', row.C || '', row.ST), by: admin.nameOf(uid), pc: '', t: tm(row.W), src: 'col', key: String(w) + ':' + (row.C || '') };
}

function start({ db, sql, SQL_CONFIG, log }) {
  const base = db.collection('businesses').doc('noor-traders'), BA = base.collection('blueAccess'), WQ = base.collection('waOut');
  let PN = null; try { PN = require('./pc-names.js'); PN.start(base); } catch (e) { PN = null; }
  const pcName = h => { if (!h) return ''; try { const m = PN ? PN.names() : {}; return m[h] || m['DESKTOP-' + h] || h.replace(/^DESKTOP-/i, ''); } catch { return h; } };
  let S = { v: 1, tb: {}, seen: {}, touch: {}, day: '', n: 0 };
  try { const x = JSON.parse(fs.readFileSync(FILE, 'utf8')); if (x && x.v === 1) S = { ...S, ...x }; } catch {}
  const saveS = () => { try { fs.writeFileSync(FILE, JSON.stringify(S)); } catch (e) { log('🔐 file: ' + e.message); } };
  let cfg = {}, cfgSeen = false, to = '', pool = null, meta = null, metaAt = 0, users = [], admin = { ids: new Set(), names: new Set(), nameOf: () => '' };
  let Q = [], qAt = 0, err = '', smp = [], la = null, busy = false, delAt = 0, stAt = 0, lastSt = '';

  BA.doc('adminWa').onSnapshot(s => { cfg = s.exists ? s.data() || {} : {}; cfgSeen = true; metaAt = 0; }, e => { log('🔐 setting: ' + e.message); cfgSeen = true; });
  BA.doc('waParchi').onSnapshot(s => { const d = s.exists ? s.data() || {} : {}, pf = Array.isArray(d.prFrom) ? d.prFrom : []; to = normPh(pf[0]); }, e => log('🔐 number: ' + e.message));

  async function getPool() {
    if (pool && pool.connected) return pool;
    try { await pool?.close(); } catch {}
    pool = await new sql.ConnectionPool(SQL_CONFIG).connect();
    return pool;
  }
  async function cols(p, t) {
    const r = await p.request().input('t', sql.NVarChar(128), t).query(`SELECT c.name AS C, ty.name AS Y FROM sys.columns c JOIN sys.types ty ON ty.user_type_id = c.user_type_id WHERE c.object_id = OBJECT_ID('dbo.' + @t)`);
    return r.recordset.map(x => ({ c: String(x.C), y: String(x.Y) }));
  }
  // POS ke khane + users (har 30 min ya setting badle)
  async function loadMeta(p) {
    const M = {};
    for (const T of TABLES) {
      try {
        const cs = await cols(p, T.t); if (!cs.length) { M[T.t] = { ok: 0, err: 'table nahi' }; continue; }
        const has = n => cs.find(x => low(x.c) === low(n))?.c || '';
        const pk = has(T.t + 'ID'); if (!pk) { M[T.t] = { ok: 0, err: 'ID khana nahi' }; continue; }
        const sn = has('SystemNotes') || has('SystemNote');
        const ons = cs.filter(x => /On$/i.test(x.c) && /date|time/i.test(x.y)).map(x => x.c);
        const byOf = on => has(on.replace(/On$/i, 'By'));
        const pairs = ons.map(on => ({ on, by: byOf(on) })).filter(x => x.by);
        if (!sn && !pairs.length) { M[T.t] = { ok: 0, err: 'kis ne ka khana nahi' }; continue; }
        if (!sn && T.t !== 'Voucher') { M[T.t] = { ok: 0, err: 'SystemNotes nahi (hamari scripts se farq nahi ho sakta)' }; continue; }
        const no = T.no.map(has).find(Boolean) || cs.find(x => /(No|Code)$/i.test(x.c) && !/Phone|Mobile|CNIC|NTN|Bilty|CC/i.test(x.c))?.c || pk;
        const amt = (T.amt || []).map(has).find(Boolean) || '';
        const st = has('DocStatusID');
        const party = has('PartyID');
        M[T.t] = { ok: 1, pk, sn, pairs, no, amt, st, party, sub: T.sub || '' };
      } catch (e) { M[T.t] = { ok: 0, err: clip(e.message || e, 80) }; }
    }
    // users — sirf naam ke khane
    users = [];
    try {
      const cs = (await cols(p, 'Users')).map(x => x.c);
      const id = cs.find(c => /^userid$/i.test(c));
      const nm = cs.filter(c => /^(user ?name|login(name|id)?|fullname|name|displayname)$/i.test(c) && !/pass|pwd|pin/i.test(c)).slice(0, 3);
      const act = cs.find(c => /^isactive$/i.test(c));
      if (id && nm.length) {
        const r = await p.request().query(`SELECT [${id}] AS I, ${nm.map((c, i) => `CAST([${c}] AS NVARCHAR(100)) AS N${i}`).join(', ')}${act ? `, [${act}] AS A` : ''} FROM dbo.Users`);
        users = r.recordset.map(x => ({ id: Number(x.I) || 0, n: nm.map((c, i) => String(x['N' + i] || '').trim()).filter(Boolean), a: act ? !!x.A : true })).filter(u => u.id && u.n.length);
      }
    } catch (e) { err = 'Users: ' + clip(e.message || e, 60); }
    const want = Array.isArray(cfg.u) ? cfg.u.map(low).filter(Boolean) : [];
    const isAd = u => want.length ? u.n.some(n => want.includes(low(n))) : u.n.some(n => /^admin/i.test(n));
    const ad = users.filter(isAd);
    admin = { ids: new Set(ad.map(u => u.id)), names: new Set([...ad.flatMap(u => u.n.map(low)), ...want]), nameOf: id => (users.find(u => u.id === id)?.n || [String(id)])[0] };
    meta = M; metaAt = Date.now();
  }
  function selOf(T, m, where) {
    const amt = m.amt ? `x.[${m.amt}]` : m.sub === 'vch' ? `(SELECT SUM(ISNULL(vd.Debit,0)) FROM dbo.VoucherDetail vd WHERE vd.VoucherID = x.[${m.pk}])`
      : m.sub === 'pur' ? `(SELECT SUM(ISNULL(d.Qty,0) * ISNULL(d.Rate,0)) FROM dbo.PurchaseDetail d WHERE d.PurchaseID = x.[${m.pk}])` : 'NULL';
    const W = m.pairs.length ? `(SELECT MAX(v) FROM (VALUES ${m.pairs.map(p => `(x.[${p.on}])`).join(',')}) q(v))` : 'NULL';
    const U = m.pairs.length ? `CASE ${m.pairs.map(p => `WHEN x.[${p.on}] = ${W} THEN x.[${p.by}]`).join(' ')} ELSE NULL END` : 'NULL';
    const C = m.pairs.length ? `CASE ${m.pairs.map(p => `WHEN x.[${p.on}] = ${W} THEN '${p.on}'`).join(' ')} ELSE '' END` : "''";
    return `SELECT TOP 300 x.[${m.pk}] AS K, CAST(x.[${m.no}] AS NVARCHAR(120)) AS N, ${amt} AS M, ${m.st ? `x.[${m.st}]` : 'NULL'} AS ST,
      ${m.sn ? `RIGHT(CAST(x.[${m.sn}] AS NVARCHAR(MAX)), 700)` : "''"} AS SN, ${W} AS W, ${U} AS U, ${C} AS C,
      ${m.party ? `(SELECT TOP 1 CAST(pt.PartyName AS NVARCHAR(80)) FROM dbo.Party pt WHERE pt.PartyID = x.[${m.party}])` : 'NULL'} AS P
      FROM dbo.[${T}] x WHERE ${where} ORDER BY x.[${m.pk}]`;
  }
  async function scanTable(p, T, m, now) {
    const st = S.tb[T] || (S.tb[T] = {});
    if (!st.pk || !st.s || now - Number(st.at || 0) > 2 * 3600000) {   // pehli dafa / lamba band = sirf abhi se
      const r = await p.request().query(`SELECT ISNULL(MAX([${m.pk}]),0) AS K, GETDATE() AS D FROM dbo.[${T}]`);
      st.pk = Number(r.recordset[0].K) || 0; st.s = new Date(r.recordset[0].D).getTime(); st.at = now; return [];
    }
    const since = new Date(st.s - 2000);
    const conds = [`x.[${m.pk}] > @pk`];
    if (m.pairs.length) conds.push(`(x.[${m.pk}] > @fl AND (${m.pairs.map(p => `x.[${p.on}] > @s`).join(' OR ')}))`);
    let rows;
    try {
      rows = (await p.request().input('pk', sql.Int, st.pk).input('fl', sql.Int, Math.max(0, st.pk - PK_WIN)).input('s', sql.DateTime, since).query(selOf(T, m, conds.join(' OR ')))).recordset;
    } catch (e) {   // raqam / party wala hissa POS mein na chale = un ke baghair
      if (m.amt || m.sub || m.party) { m.amt = ''; m.sub = ''; m.party = ''; rows = (await p.request().input('pk', sql.Int, st.pk).input('fl', sql.Int, Math.max(0, st.pk - PK_WIN)).input('s', sql.DateTime, since).query(selOf(T, m, conds.join(' OR ')))).recordset; }
      else throw e;
    }
    const out = [];
    for (const r of rows) {
      const k = Number(r.K) || 0; if (k > st.pk) st.pk = k;
      const w = r.W instanceof Date ? r.W.getTime() : 0; if (w > st.s) st.s = w;
      const j = judge(r, T, admin); if (!j) continue;
      const key = `${T}:${k}:${j.key}`;
      if (S.seen[key]) continue; S.seen[key] = now;
      S.touch[`${T}:${k}`] = { at: now, no: clip(r.N, 40), m: r.M == null ? null : Number(r.M) };
      out.push({ T, k, no: clip(r.N, 40), m: r.M == null ? null : Number(r.M), p: clip(r.P, 30), ...j });
    }
    st.at = now;
    return out;
  }
  async function delCheck(p, now) {
    const by = {};
    for (const [key, v] of Object.entries(S.touch)) { if (now - Number(v.at) > KEEP) { delete S.touch[key]; continue; } const [T, k] = key.split(':'); (by[T] = by[T] || []).push(Number(k)); }
    const out = [];
    for (const [T, ids] of Object.entries(by)) {
      const m = meta && meta[T]; if (!m || !m.ok) continue;
      for (let i = 0; i < ids.length; i += 400) {
        const part = ids.slice(i, i + 400).filter(n => Number.isInteger(n) && n > 0); if (!part.length) continue;
        const r = await p.request().query(`SELECT [${m.pk}] AS K FROM dbo.[${T}] WHERE [${m.pk}] IN (${part.join(',')})`);
        const have = new Set(r.recordset.map(x => Number(x.K)));
        for (const k of part) if (!have.has(k)) { const v = S.touch[`${T}:${k}`] || {}; delete S.touch[`${T}:${k}`]; out.push({ T, k, no: v.no || String(k), m: v.m, lab: '🗑 Mita diya', by: '', pc: '', t: tm(new Date()), del: 1 }); }
      }
    }
    return out;
  }
  function lineOf(e, i) {
    const nm = (TABLES.find(x => x.t === e.T) || {}).nm || e.T;
    const bits = [`${i}. ${e.t || ''}`, e.lab, `${nm} ${e.no}`, e.m != null && Math.abs(e.m) >= 0.01 ? 'Rs ' + fmt(e.m) : '', e.p || '', e.pc ? '🖥 ' + pcName(e.pc) : '', e.by ? '👤 ' + e.by : ''].filter(Boolean);
    return bits.join(' · ') + (e.del ? ' (pehle admin ne chhua tha — kis ne mitaya POS nahi likhta)' : '');
  }
  async function flush(now, force) {
    if (!Q.length) return;
    if (!force && Q.length < BATCH_MAX && now - qAt < BATCH_MS) return;
    const list = Q.splice(0, 25);
    if (cfg.on === false) return;
    const day = dk(new Date()); if (S.day !== day) { S.day = day; S.n = 0; }
    if (!to) { err = 'Malik ka number set nahi (WhatsApp Parchi setting)'; return; }
    if (S.n >= DAY_MAX) { err = 'Aaj ki hadd (' + DAY_MAX + ' paigham) poori'; return; }
    const txt = [`🔐 *Admin ID se POS mein kaam* (${list.length})`, ...list.map((e, i) => lineOf(e, i + 1)), Q.length ? `… aur ${Q.length} agle paigham mein` : ''].filter(Boolean).join('\n').slice(0, 3500);
    const id = 'rp-ad-' + now;
    try { await WQ.doc(id).create({ st: 'new', at: Date.now(), to, nm: 'Malik', kind: 'rem', eid: id, txt }); S.n++; la = { at: now, n: list.length }; err = ''; log(`🔐 📲 ${list.length} kaam malik ko`); }
    catch (e) { err = 'WhatsApp: ' + clip(e.message || e, 60); Q.unshift(...list); }
  }
  async function status(force) {
    const now = Date.now();
    const st = { ver: VER, on: cfg.on !== false ? 1 : 0, us: JSON.stringify(users.slice(0, 60).map(u => [u.id, u.n[0] || '', u.n[1] || '', admin.ids.has(u.id) ? 1 : 0, u.a ? 1 : 0])),
      tb: JSON.stringify(Object.entries(meta || {}).map(([t, m]) => [t, m.ok ? 1 : 0, m.err || ''])), n: S.day === dk(new Date()) ? S.n : 0, la, q: Q.length,
      smp: JSON.stringify(smp.slice(-5)), touch: Object.keys(S.touch).length, err: clip(err, 140) };
    const sig = JSON.stringify(st);
    if (!force && sig === lastSt && now - stAt < 10 * 60000) return;
    if (!force && now - stAt < 15000) return;
    lastSt = sig; stAt = now;
    try { await BA.doc('adminWaSt').set({ ...st, at: now }); } catch (e) { log('🔐 haal: ' + e.message); }
  }
  async function tick() {
    if (busy || !cfgSeen) return; busy = true;
    const now = Date.now();
    try {
      const p = await getPool();
      if (!meta || now - metaAt > 30 * 60000) { await loadMeta(p); status(true); }
      const found = [];
      for (const T of TABLES) {
        const m = meta[T.t]; if (!m || !m.ok) continue;
        try { found.push(...await scanTable(p, T.t, m, now)); }
        catch (e) { m.ok = 0; m.err = clip(e.message || e, 80); log(`🔐 ${T.t}: ${m.err}`); }
      }
      if (now - delAt > DEL_MS) { delAt = now; try { found.push(...await delCheck(p, now)); } catch (e) { log('🔐 mitana: ' + (e.message || e)); } }
      if (found.length) { if (!Q.length) qAt = now; Q.push(...found); smp.push(...found.map(e => clip(lineOf(e, '•'), 140))); smp = smp.slice(-5); }
      for (const [k, v] of Object.entries(S.seen)) if (now - v > KEEP) delete S.seen[k];
      const tk = Object.keys(S.touch); if (tk.length > TOUCH_MAX) tk.sort((a, b) => S.touch[a].at - S.touch[b].at).slice(0, tk.length - TOUCH_MAX).forEach(k => delete S.touch[k]);
      await flush(now, false);
      saveS();
      if (!found.length && err && /^SQL/.test(err)) err = '';
    } catch (e) {
      err = 'SQL: ' + clip(e.message || e, 80); log('🔐 ' + err);
      try { await pool?.close(); } catch {} pool = null;
    } finally { busy = false; status(false); }
  }
  setTimeout(() => { tick(); setInterval(tick, POLL); }, +process.env.AWS || 15000);
  log(`🔐 admin-wa v${VER} tayyar (admin ID ka kaam = malik ko WhatsApp)`);
}
module.exports = { start, VER, _t: { acts, judge, label, snTime, onMs, OURS } };
