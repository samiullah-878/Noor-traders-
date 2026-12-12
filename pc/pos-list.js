// =========================================================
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
const V = 1, PART = 250000, MAXP = 12;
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
const SQL_TRG = `SELECT tr.name AS T, OBJECT_SCHEMA_NAME(tr.parent_id) + '.' + OBJECT_NAME(tr.parent_id) AS P, tr.is_disabled AS D, tr.is_instead_of_trigger AS X
  FROM sys.triggers tr WHERE tr.parent_class = 1 AND tr.is_ms_shipped = 0`;

async function scan(pool) {
  const o = { db: '', tables: [], views: [], procs: [], funcs: [], fks: [], trgs: [], err: [] };
  const safe = async (k, t) => { try { return await q(pool, t); } catch (e) { o.err.push(k + ': ' + cut(e.message || e, 140)); return []; } };
  try { o.db = String((await q(pool, 'SELECT DB_NAME() AS D'))[0].D || ''); } catch (e) { o.err.push('db: ' + cut(e.message || e, 140)); }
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
  o.trgs = (await safe('trg', SQL_TRG)).map(r => r.T + ' @ ' + r.P + (r.X ? ' (instead of)' : '') + (r.D ? ' (band)' : '')).sort();
  return o;
}
function counts(o) {
  return { tables: o.tables.length, used: o.tables.filter(t => t.rows > 0).length, cols: o.tables.reduce((s, t) => s + t.cols.length, 0),
    views: o.views.length, procs: o.procs.length, funcs: o.funcs.length, fks: o.fks.length, trgs: o.trgs.length };
}
function text(o, at) {
  const n = counts(o), L = [];
  L.push('POS KI POORI LIST  (pos-list v' + V + ')');
  L.push('PC: ' + os.hostname() + ' · database: ' + (o.db || '?') + ' · ' + new Date(at).toISOString().slice(0, 16).replace('T', ' ') + ' UTC');
  L.push('Sirf naam aur ginti — kisi table ka data nahi parha gaya, POS mein kuch nahi badla.');
  L.push('Tables ' + n.tables + ' (data wali ' + n.used + ') · khane ' + n.cols + ' · views ' + n.views + ' · procedures ' + n.procs + ' · functions ' + n.funcs + ' · FK ' + n.fks + ' · triggers ' + n.trgs);
  L.push('', '== 1. TABLES (zyada qataron wali pehle) ==');
  for (const t of o.tables) { L.push('', t.n + '  —  ' + t.rows + ' qatar · ' + t.cols.length + ' khane'); for (const c of t.cols) L.push('    ' + c); }
  L.push('', '== 2. FOREIGN KEYS (kaun si table kis se juri hai) =='); for (const f of o.fks) L.push(f);
  L.push('', '== 3. VIEWS =='); for (const v of o.views) L.push(v.n + '  (' + v.cols.map(c => c.split(' ')[0]).join(', ') + ')');
  L.push('', '== 4. PROCEDURES =='); for (const p of o.procs) L.push(p.n + '(' + p.ps.join(', ') + ')');
  L.push('', '== 5. FUNCTIONS =='); for (const p of o.funcs) L.push(p.n + '(' + p.ps.join(', ') + ')');
  L.push('', '== 6. TRIGGERS =='); for (const t of o.trgs) L.push(t);
  if (o.err.length) L.push('', '== jo hissa nahi parha ja saka ==', ...o.err);
  return L.join('\r\n') + '\r\n';
}
async function run(pool, col, log) {
  try {
    const ref = col.doc('posList'), old = (await ref.get()).data() || {};
    if (Number(old.v) === V && old.host === os.hostname()) return;
    log('📋 POS ki poori list shuru (sirf parhna — naam aur ginti)…');
    const at = Date.now(), o = await scan(pool), n = counts(o), t = text(o, at);
    try { fs.writeFileSync(path.join(__dirname, 'pos-list.txt'), t); } catch (e) { log('📋 list file: ' + (e.message || e)); }
    const parts = []; for (let i = 0; i < t.length && parts.length < MAXP; i += PART) parts.push(t.slice(i, i + PART));
    for (let i = 0; i < parts.length; i++) await col.doc('posListP' + i).set({ i, t: parts[i] });
    // tables hi na milin = nakaam: v 0 rakho taake agli dafa (service dobara shuru) phir koshish ho
    await ref.set({ at, host: os.hostname(), v: n.tables ? V : 0, n, parts: parts.length, len: t.length, cutAt: t.length > PART * MAXP ? PART * MAXP : 0, err: o.err.slice(0, 10) });
    log(`📋 POS list v${V}: tables ${n.tables} (data wali ${n.used}) · khane ${n.cols} · procedures ${n.procs} · views ${n.views} · triggers ${n.trgs} · ${Math.round(t.length / 1024)} KB · ${parts.length} hisse${o.err.length ? ' · ghalti ' + o.err.length : ''}`);
  } catch (e) { log('📋 pos-list: ' + (e.message || e)); }
}
module.exports = { run, V, _t: { scan, text, typ, counts } };
