// =========================================================
//  pos-list.js  v2.1 (2026-12-14 raat, malik: v2.0 ki list mein Sale / Purchase / Voucher wale procedures kat gaye — ABC tarteeb + 90 ki hadd = Item par ruk gayi
//    -> 'Ok kar do'): zaroori procedures PEHLE (Sale -> Return -> Purchase -> Voucher -> Transfer -> Stock -> Item -> Party -> Account), hadd 250,
//    + FUNCTIONS KI LIKHAI (bill / voucher number banane wale uf_GetMax* — naye server ke liye zaroori). Ab bhi sirf parhna.
//  pos-list.js  v2.0 (2026-12-14) — malik: 'POS ka code dekh kar sab hamari screens ke saath · local server apna · database ka structure dekh lo'
//    (plan ka Qadam 0, OK): v1 ki fehrist + (0) HAALAT: SQL ka version / edition, database ki files ka size (Express = 10 GB fi database),
//    instance ke sab database ka size, PC ki RAM / CPU / disk / LAN IP (local server ke liye) · (7) sale / purchase / voucher / stock / transfer /
//    party / account / item / return / adjust / post / ledger wale PROCEDURES KI LIKHAI (har ek 15000 harf tak, password jaisi likhai ***)
//    · (8) TRIGGERS KI LIKHAI. Ab bhi kisi table ki QATAR (data) nahi parhi jati, POS mein kuch nahi likhta. V 2 = PC khud dobara chalata hai.
//  pos-list.js  v1.0 (2026-12-13) — 📋 POS KI POORI LIST (SIRF PARHNA — POS mein kuch nahi likhta)
//  Malik (13 Dec 2026): 'POS hata kar Blue Khata apne SQL par' -> pehla qadam = POS ke SAARE tables / khane / ginti ki list.
//    Plan par 'Ok' + 'Auto lag dena'.
//  Kya parhta hai: SIRF database ki fehrist (sys.* catalog) — tables ke naam, khanon ke naam + qism, qataron ki GINTI, PK / FK,
//    views, procedures / functions ke naam + params, triggers ke naam.
//    Kisi table ki koi QATAR (bill / gahak / login ka data) NAHI parhi jati; procedure ke andar ki likhai bhi nahi.
//  Nateeja: (1) LOCAL file C:\khata-sync\pos-list.txt
//           (2) blueAccess/posList { at, host, v, n, parts, err } + blueAccess/posListP0.. { i, t }  — sirf malik parh sakta hai (rules ka generic owner rule)
//    -> app Settings → 🖥️ PC scripts → "📋 POS ki poori list" (⬇️ file). GitHub par KABHI nahi (repo public).
//  Chalana: rate-change.js shuru ke 40 s baad ek dafa (V badle ya PC badle to dobara). SQL password / connection kahin nahi chhapta.
// =========================================================
const fs = require('fs'), path = require('path'), os = require('os');
const V = 2.1, PART = 250000, MAXP = 12, DEF_CAP = 15000, MAX_DEFS = 250;   // v2.1: 90 -> 250
// v2.1: likhai ki tarteeb — jo naye server / apni screens ke liye sab se zaroori (pehle wale pehle), baqi ABC
const PRI = [/^usp_Sale_|^usp_SaleDetail_/i, /^usp_SaleReturn/i, /^usp_Purchase_|^usp_PurchaseDetail_/i, /^usp_PurchaseReturn/i, /^usp_Voucher/i,
  /^usp_StockTransfer/i, /^usp_StockLedger/i, /ItemBranchRate|ItemBatchStock|ItemSubCode/i, /^usp_Items?_/i, /^usp_Party/i, /^usp_Account/i, /^usp_Adjustment/i];
const rank = n => { const i = PRI.findIndex(r => r.test(String(n))); return i < 0 ? PRI.length : i; };
const KEY_RX = /sale|purchase|voucher|stock|transfer|party|account|item|return|adjust|post|ledger|branch|cash|receiv/i;
// password / pin jaisi likhai kabhi file mein nahi
const mask = t => String(t || '').replace(/(pass\w*|pwd|secret|token)(\s*[=:]\s*)('[^']*'|"[^"]*"|[^\s,;)]+)/gi, '$1$2***');
const q = async (pool, t, ms) => { const rq = pool.request(); rq.timeout = ms || 30000; return (await rq.query(t)).recordset; };
const cut = (v, n) => { const s = String(v === null || v === undefined ? '' : v); return s.length > n ? s.slice(0, n) + '…' : s; };
// qism ka chhota naam: nvarchar(50) · decimal(18,2) · int
function typ(r) {
  const y = String(r.Y || '?'), L = Number(r.L);
  if (/^n(var)?char$/i.test(y)) return y + '(' + (L < 0 ? 'max' : L / 2) + ')';
  if (/^(var)?(char|binary)$/i.test(y)) return y + '(' + (L < 0 ? 'max' : L) + ')';
  if (/^(decimal|numeric)$/i.test(y)) return y + '(' + Number(r.P) + ',' + Number(r.X) + ')';
  return y;
}
const SQL_TABLES = `SELECT s.name AS S, t.name AS T, t.object_id AS O, ISNULL(SUM(p.rows), 0) AS N
  FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id
  LEFT JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0, 1)
  WHERE t.is_ms_shipped = 0 GROUP BY s.name, t.name, t.object_id`;
const SQL_COLS = `SELECT c.object_id AS O, c.column_id AS I, c.name AS C, ty.name AS Y, c.max_length AS L, c.precision AS P, c.scale AS X,
    c.is_nullable AS Z, c.is_identity AS D, c.is_computed AS M
  FROM sys.columns c JOIN sys.types ty ON ty.user_type_id = c.user_type_id JOIN sys.objects o ON o.object_id = c.object_id
  WHERE o.type IN ('U', 'V') AND o.is_ms_shipped = 0`;
const SQL_PK = `SELECT i.object_id AS O, ic.column_id AS I FROM sys.indexes i
  JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id WHERE i.is_primary_key = 1`;
const SQL_FK = `SELECT OBJECT_SCHEMA_NAME(fc.parent_object_id) + '.' + OBJECT_NAME(fc.parent_object_id) AS A, COL_NAME(fc.parent_object_id, fc.parent_column_id) AS AC,
    OBJECT_SCHEMA_NAME(fc.referenced_object_id) + '.' + OBJECT_NAME(fc.referenced_object_id) AS B, COL_NAME(fc.referenced_object_id, fc.referenced_column_id) AS BC
  FROM sys.foreign_key_columns fc`;
const SQL_VIEWS = `SELECT SCHEMA_NAME(schema_id) AS S, name AS T, object_id AS O FROM sys.views WHERE is_ms_shipped = 0`;
const SQL_MODS = `SELECT SCHEMA_NAME(schema_id) AS S, name AS T, object_id AS O, RTRIM(type) AS K FROM sys.objects
  WHERE type IN ('P', 'FN', 'IF', 'TF') AND is_ms_shipped = 0`;
const SQL_PARAMS = `SELECT p.object_id AS O, p.parameter_id AS I, p.name AS C, ty.name AS Y, p.max_length AS L, p.precision AS P, p.scale AS X, p.is_output AS U
  FROM sys.parameters p JOIN sys.types ty ON ty.user_type_id = p.user_type_id JOIN sys.objects o ON o.object_id = p.object_id
  WHERE o.type IN ('P', 'FN', 'IF', 'TF') AND o.is_ms_shipped = 0`;
const SQL_TRG = `SELECT tr.name AS T, OBJECT_SCHEMA_NAME(tr.parent_id) + '.' + OBJECT_NAME(tr.parent_id) AS P, tr.is_disabled AS D, tr.is_instead_of_trigger AS X, tr.object_id AS O
  FROM sys.triggers tr WHERE tr.parent_class = 1 AND tr.is_ms_shipped = 0`;
// v2: haalat — SQL ka version, database ki files, instance ke sab database (MB)
const SQL_SYS = `SELECT CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(40)) AS V, CAST(SERVERPROPERTY('Edition') AS nvarchar(120)) AS E,
    CAST(SERVERPROPERTY('ProductLevel') AS nvarchar(20)) AS L, CAST(SERVERPROPERTY('ServerName') AS nvarchar(120)) AS S`;
const SQL_FILES = `SELECT name AS N, type_desc AS T, CAST(size AS bigint) * 8 / 1024 AS MB, CAST(FILEPROPERTY(name, 'SpaceUsed') AS bigint) * 8 / 1024 AS U, max_size AS X
  FROM sys.database_files`;
const SQL_DBS = `SELECT DB_NAME(database_id) AS D, SUM(CASE WHEN type = 0 THEN CAST(size AS bigint) ELSE 0 END) * 8 / 1024 AS DMB,
    SUM(CASE WHEN type = 1 THEN CAST(size AS bigint) ELSE 0 END) * 8 / 1024 AS LMB FROM sys.master_files GROUP BY database_id`;
// v2: PC ki haalat (local server ke liye) — RAM / CPU / disk / LAN IP. Password / setting kuch nahi.
function pcInfo() {
  const o = { ram: 0, free: 0, cpu: 0, cpuName: '', node: process.version, ip: [], disks: [] };
  try { o.ram = Math.round(os.totalmem() / 1048576); o.free = Math.round(os.freemem() / 1048576); } catch {}
  try { const c = os.cpus() || []; o.cpu = c.length; o.cpuName = cut(c[0] && c[0].model || '', 60); } catch {}
  try { const ni = os.networkInterfaces(); for (const k of Object.keys(ni)) for (const a of ni[k] || []) if (a && a.family === 'IPv4' && !a.internal) o.ip.push(k + ': ' + a.address); } catch {}
  if (typeof fs.statfsSync === 'function') for (const d of 'CDEFG') {
    try { const st = fs.statfsSync(d + ':\\'); o.disks.push({ d, tot: Math.round(st.blocks * st.bsize / 1073741824), free: Math.round(st.bavail * st.bsize / 1073741824) }); } catch {}
  }
  return o;
}

async function scan(pool) {
  const o = { db: '', sys: null, files: [], dbs: [], pc: pcInfo(), tables: [], views: [], procs: [], funcs: [], fks: [], trgs: [], defs: [], tdefs: [], fdefs: [], defsAll: 0, err: [] };
  const safe = async (k, t) => { try { return await q(pool, t); } catch (e) { o.err.push(k + ': ' + cut(e.message || e, 140)); return []; } };
  try { o.db = String((await q(pool, 'SELECT DB_NAME() AS D'))[0].D || ''); } catch (e) { o.err.push('db: ' + cut(e.message || e, 140)); }
  o.sys = (await safe('sys', SQL_SYS))[0] || null;
  o.files = await safe('files', SQL_FILES);
  o.dbs = (await safe('dbs', SQL_DBS)).sort((a, b) => (Number(b.DMB) || 0) - (Number(a.DMB) || 0));
  const tb = await safe('tables', SQL_TABLES), cols = await safe('cols', SQL_COLS), pk = await safe('pk', SQL_PK);
  const pkSet = new Set(pk.map(r => r.O + ':' + r.I)), byObj = new Map();
  for (const c of cols) { if (!byObj.has(c.O)) byObj.set(c.O, []); byObj.get(c.O).push(c); }
  const colsOf = id => (byObj.get(id) || []).sort((a, b) => a.I - b.I).map(c =>
    c.C + ' ' + typ(c) + (pkSet.has(c.O + ':' + c.I) ? ' PK' : '') + (c.D ? ' identity' : '') + (c.M ? ' computed' : '') + (c.Z ? '' : ' NOT NULL'));
  o.tables = tb.map(r => ({ n: r.S + '.' + r.T, rows: Number(r.N) || 0, cols: colsOf(r.O) })).sort((a, b) => b.rows - a.rows || a.n.localeCompare(b.n));
  o.views = (await safe('views', SQL_VIEWS)).map(r => ({ n: r.S + '.' + r.T, cols: colsOf(r.O) })).sort((a, b) => a.n.localeCompare(b.n));
  const mods = await safe('mods', SQL_MODS), prm = await safe('params', SQL_PARAMS), pBy = new Map();
  for (const p of prm) { if (!Number(p.I)) continue; if (!pBy.has(p.O)) pBy.set(p.O, []); pBy.get(p.O).push(p); }
  for (const m of mods) {
    const ps = (pBy.get(m.O) || []).sort((a, b) => a.I - b.I).map(p => p.C + ' ' + typ(p) + (p.U ? ' OUT' : ''));
    (m.K === 'P' ? o.procs : o.funcs).push({ n: m.S + '.' + m.T, ps });
  }
  o.procs.sort((a, b) => a.n.localeCompare(b.n)); o.funcs.sort((a, b) => a.n.localeCompare(b.n));
  o.fks = (await safe('fk', SQL_FK)).map(r => r.A + '.' + r.AC + ' -> ' + r.B + '.' + r.BC).sort();
  const trg = await safe('trg', SQL_TRG);
  o.trgs = trg.map(r => r.T + ' @ ' + r.P + (r.X ? ' (instead of)' : '') + (r.D ? ' (band)' : '')).sort();
  // v2: kaam wale procedures + sab triggers ki likhai (object_id hindsa hai — SQL mein seedha, koi likhai nahi jurti)
  const def = async (k, id) => { const r = await safe('def ' + k, 'SELECT OBJECT_DEFINITION(' + Math.floor(Number(id) || 0) + ') AS D'); return r[0] && r[0].D ? String(r[0].D) : ''; };
  const capT = t => { t = mask(t); return t.length > DEF_CAP ? t.slice(0, DEF_CAP) + '\r\n… (' + (t.length - DEF_CAP) + ' harf aur — kaate)' : t; };
  const keyMods = mods.filter(m => m.K === 'P' && KEY_RX.test(m.T)).sort((a, b) => rank(a.T) - rank(b.T) || String(a.T).localeCompare(String(b.T)));   // v2.1
  o.defsAll = keyMods.length;
  for (const m of keyMods.slice(0, MAX_DEFS)) o.defs.push({ n: m.S + '.' + m.T, t: capT(await def(m.T, m.O)) });
  for (const r of trg) o.tdefs.push({ n: r.T + ' @ ' + r.P, t: capT(await def(r.T, r.O)) });
  // v2.1: sab functions ki likhai (bill / voucher number, saal — chhoti hoti hain)
  for (const m of mods.filter(x => x.K !== 'P').sort((a, b) => String(a.T).localeCompare(String(b.T)))) o.fdefs.push({ n: m.S + '.' + m.T, t: capT(await def(m.T, m.O)) });
  return o;
}
function counts(o) {
  return { tables: o.tables.length, used: o.tables.filter(t => t.rows > 0).length, cols: o.tables.reduce((s, t) => s + t.cols.length, 0),
    views: o.views.length, procs: o.procs.length, funcs: o.funcs.length, fks: o.fks.length, trgs: o.trgs.length,
    mb: o.files.filter(f => /ROWS/i.test(f.T)).reduce((s, f) => s + (Number(f.MB) || 0), 0), defs: o.defs.length, fdefs: o.fdefs.length, ram: o.pc ? o.pc.ram : 0 };
}
function text(o, at) {
  const n = counts(o), L = [];
  L.push('POS KI POORI LIST  (pos-list v' + V + ')');
  L.push('PC: ' + os.hostname() + ' · database: ' + (o.db || '?') + ' · ' + new Date(at).toISOString().slice(0, 16).replace('T', ' ') + ' UTC');
  L.push('Sirf naam, ginti, size aur procedures ki likhai — kisi table ka data (qatar) nahi parha gaya, POS mein kuch nahi badla.');
  L.push('Tables ' + n.tables + ' (data wali ' + n.used + ') · khane ' + n.cols + ' · views ' + n.views + ' · procedures ' + n.procs + ' · functions ' + n.funcs + ' · FK ' + n.fks + ' · triggers ' + n.trgs);
  // v2: 0. haalat
  const s0 = o.sys || {}, pc = o.pc || {};
  L.push('', '== 0. HAALAT ==');
  L.push('SQL: ' + (s0.E || '?') + ' · version ' + (s0.V || '?') + ' ' + (s0.L || '') + ' · server ' + (s0.S || '?'));
  for (const f of o.files) L.push('  file ' + f.N + ' (' + f.T + '): ' + f.MB + ' MB' + (f.U != null ? ' · istemal ' + f.U + ' MB' : '') + (Number(f.X) === -1 ? ' · hadd nahi' : ''));
  L.push('Is database ka data: ' + n.mb + ' MB' + (/express/i.test(s0.E || '') ? ' (Express ki hadd 10240 MB fi database)' : ''));
  if (o.dbs.length) { L.push('Is SQL ke sab database (data MB / log MB):'); for (const d of o.dbs) L.push('  ' + d.D + ': ' + d.DMB + ' / ' + d.LMB); }
  L.push('PC: RAM ' + pc.ram + ' MB (khali ' + pc.free + ') · CPU ' + pc.cpu + ' · ' + (pc.cpuName || '') + ' · Node ' + pc.node);
  for (const d of pc.disks || []) L.push('  disk ' + d.d + ': ' + d.free + ' GB khali / ' + d.tot + ' GB');
  if ((pc.ip || []).length) L.push('LAN IP: ' + pc.ip.join(' · '));
  L.push('', '== 1. TABLES (zyada qataron wali pehle) ==');
  for (const t of o.tables) { L.push('', t.n + '  —  ' + t.rows + ' qatar · ' + t.cols.length + ' khane'); for (const c of t.cols) L.push('    ' + c); }
  L.push('', '== 2. FOREIGN KEYS (kaun si table kis se juri hai) =='); for (const f of o.fks) L.push(f);
  L.push('', '== 3. VIEWS =='); for (const v of o.views) L.push(v.n + '  (' + v.cols.map(c => c.split(' ')[0]).join(', ') + ')');
  L.push('', '== 4. PROCEDURES =='); for (const p of o.procs) L.push(p.n + '(' + p.ps.join(', ') + ')');
  L.push('', '== 5. FUNCTIONS =='); for (const p of o.funcs) L.push(p.n + '(' + p.ps.join(', ') + ')');
  L.push('', '== 6. TRIGGERS =='); for (const t of o.trgs) L.push(t);
  // v2: likhai
  L.push('', '== 7. PROCEDURES KI LIKHAI (zaroori pehle: sale -> return -> purchase -> voucher -> transfer -> stock -> item -> party -> account, phir baqi — ' + o.defs.length + ' / ' + o.defsAll + ', har ek ' + DEF_CAP + ' harf tak) ==');
  for (const d of o.defs) L.push('', '-------- ' + d.n + ' --------', d.t || '(likhai nahi mili)');
  L.push('', '== 7b. FUNCTIONS KI LIKHAI (' + o.fdefs.length + ') ==');   // v2.1
  for (const d of o.fdefs) L.push('', '-------- ' + d.n + ' --------', d.t || '(likhai nahi mili)');
  L.push('', '== 8. TRIGGERS KI LIKHAI ==');
  for (const d of o.tdefs) L.push('', '-------- ' + d.n + ' --------', d.t || '(likhai nahi mili)');
  if (o.err.length) L.push('', '== jo hissa nahi parha ja saka ==', ...o.err);
  return L.join('\r\n') + '\r\n';
}
async function run(pool, col, log) {
  try {
    const ref = col.doc('posList'), old = (await ref.get()).data() || {};
    if (Number(old.v) === V && old.host === os.hostname()) return;
    log('📋 POS ki poori list v' + V + ' shuru (sirf parhna — naam, ginti, size, procedures ki likhai)…');
    const at = Date.now(), o = await scan(pool), n = counts(o), t = text(o, at);
    try { fs.writeFileSync(path.join(__dirname, 'pos-list.txt'), t); } catch (e) { log('📋 list file: ' + (e.message || e)); }
    const parts = []; for (let i = 0; i < t.length && parts.length < MAXP; i += PART) parts.push(t.slice(i, i + PART));
    for (let i = 0; i < parts.length; i++) await col.doc('posListP' + i).set({ i, t: parts[i] });
    // tables hi na milin = nakaam: v 0 rakho taake agli dafa (service dobara shuru) phir koshish ho
    await ref.set({ at, host: os.hostname(), v: n.tables ? V : 0, n, parts: parts.length, len: t.length, cutAt: t.length > PART * MAXP ? PART * MAXP : 0, err: o.err.slice(0, 10) });
    log(`📋 POS list v${V}: tables ${n.tables} (data wali ${n.used}) · khane ${n.cols} · procedures ${n.procs} (likhai ${n.defs}) · functions ki likhai ${n.fdefs} · views ${n.views} · triggers ${n.trgs} · data ${n.mb} MB · RAM ${n.ram} MB · ${Math.round(t.length / 1024)} KB · ${parts.length} hisse${o.err.length ? ' · ghalti ' + o.err.length : ''}`);
  } catch (e) { log('📋 pos-list: ' + (e.message || e)); }
}
module.exports = { run, V, _t: { scan, text, typ, counts, pcInfo, mask } };
