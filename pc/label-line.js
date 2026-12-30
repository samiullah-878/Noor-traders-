// =========================================================
//  label-line.js v1.1 (2026-12-30: hisse ke naam ke aakhir mein hukum ki pehchan = script dobara chale to bhi Cancel sirf usi ke label hataye; ready({first}) = pehla sawal pehle se poocha hua, label jaldi jaye) · v1.0 (2026-12-30) — label printer ki WINDOWS LINE ka hisaab (label-print.js v5.2 ke andar, alag service nahi)
//  Malik: 'Barcode printer bar bar ruk rha ha' -> PC record: 30 Dec 10 dafa ruka, 12:37 se 1:28 tak band -> 4 hisson ka plan -> 'Ok'.
//  (1) Har bheja hissa apne naam se ('Label <no>') yaad rehta hai: line se khud nikla = chhap gaya. (2) Windows jise 'Printed / Complete' kahe magar line mein
//  para rahe = khatam, saaf. (3) Line na hile: aam atak 2 min, roll / error / offline / pause (insaan theek kar raha hai) 10 min -> SIRF hamare label line se hataye,
//  aur jin hukmon ke label hate woh 'failed' + sent = jitne nikle (app: ▶ Baqi chhapo) — chahe woh 'done' likhe ja chuke hon. KHUD DOBARA KABHI NAHI (v4.8 ka qaida).
//  (4) Windows ki poori likhai log mein (asal jar pakarne ke liye). AI nahi.
// =========================================================
const STUCK_SHOW = 30000, LIMIT = 2 * 60000, LIMIT_MAN = 10 * 60000;
const DONE = /\b(printed|complete|deleted)\b/i, BAD = /blocked|error|paper|offline|paused|userinter|deleting/i, MAN = /error|paper|toner|offline|notavail|not available|paused|userinter|dooropen|deleting/i;

module.exports = function line({ ps, psq, printer, now = Date.now, nap = ms => new Promise(r => setTimeout(r, ms)), log = () => {}, lost = async () => {}, beat = () => {} }) {
  let lastLost = new Map(), seq = 0, last = '', movedAt = now(), looks = 0;
  const run = `${String(now()).slice(-6)}`, fly = new Map();   // naam -> {id, n}
  const idOf = id => String(id || '').replace(/[^\w-]/g, '').slice(0, 40);
  const name = (id, n) => { const k = `Label ${run}-${++seq} ${idOf(id)}`.trim(); fly.set(k, { id, n }); movedAt = now(); return k; };
  const drop = k => fly.delete(k);
  const mine = d => /^Label\b/.test(d);
  // null = PowerShell ne jawab nahi diya
  async function look() {
    const o = await ps(`Get-PrintJob -PrinterName ${psq(printer())} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id)|$($_.DocumentName)|$($_.JobStatus)" }`);
    if (o == null) return null;
    const all = o.split(/\r?\n/).map(x => x.trim()).filter(Boolean).map(x => { const [id, doc, ...st] = x.split('|'); return { id, doc: doc || '', st: st.join('|') }; });
    const kh = all.filter(j => DONE.test(j.st) && !/error|blocked/i.test(j.st)), L = all.filter(j => !kh.includes(j));
    if (kh.some(j => mine(j.doc))) await remove(kh.filter(j => mine(j.doc)));
    const here = new Set(L.map(j => j.doc)); for (const k of [...fly.keys()]) if (!here.has(k)) fly.delete(k);
    const sig = L.map(j => j.id).join(','); if (sig !== last) { last = sig; movedAt = now(); }
    return L;
  }
  const remove = J => J.length ? ps(J.map(j => `Remove-PrintJob -PrinterName ${psq(printer())} -ID ${Number(j.id) || 0} -ErrorAction SilentlyContinue`).join('; ')) : null;
  async function why(L) {
    const p = String(await ps(`"$((Get-Printer -Name ${psq(printer())} -ErrorAction SilentlyContinue).PrinterStatus)"`) || ''), raw = p + ' | ' + L.map(j => `${j.doc}: ${j.st}`).join(' ; '), t = (p + ' ' + L.map(j => j.st).join(' ')).toLowerCase();
    const man = MAN.test(t);
    const txt = /paper|toner/.test(t) ? 'Label / paper khatam ya roll atka' : /offline|notavail|not available/.test(t) ? 'Printer offline — taar / bijli dekhein' : /error|dooropen|userinter/.test(t) ? 'Printer mein error — laal batti? FEED dabayein'
      : /paused/.test(t) ? 'Printer ruka hua (PAUSE) — FEED / PAUSE dabayein' : /deleting/.test(t) ? 'Purana label line se nahi hat raha — printer band kar ke 10 second baad chalayein' : L.some(j => !mine(j.doc)) ? 'Line mein kisi aur program ka print phansa hai' : 'Print line atki hui — 2 min mein khud saaf hogi';
    return { txt, man, raw: raw.slice(0, 400) };
  }
  // SIRF hamare label. only = sirf is hukum ke. Jin ke label hate: lost(id, kitne, wajah)
  async function clean(only, reason) {
    const L = await look(); if (!L) return 0;
    const J = L.filter(j => mine(j.doc) && (!only || fly.get(j.doc)?.id === only || (idOf(only) && j.doc.endsWith(' ' + idOf(only))))); if (!J.length) return 0;
    await remove(J); const by = new Map();
    for (const j of J) { const f = fly.get(j.doc); fly.delete(j.doc); if (f) by.set(f.id, (by.get(f.id) || 0) + f.n); }
    if (!only) for (const [id, n] of by) await lost(id, n, reason);
    movedAt = now(); lastLost = by; return only ? by.get(only) || 0 : J.length;
  }
  const limitOf = w => w.man ? LIMIT_MAN : LIMIT;
  // agla hissa tab jab line mein <= 1 (aur woh kharab na ho). 'ok' = bhejo · 'cancel' · {lost: n} = isi hukum ke n label line se hataye gaye · Error = printer chal hi nahi raha
  async function ready(id, { cancel = () => false, stuck = async () => {}, first = null } = {}) {
    let shown = false, resumed = false, cleaned = 0; const own = () => [...fly.values()].some(f => f.id === id); movedAt = now();
    const off = async () => { if (shown) { shown = false; await stuck(''); } };
    for (;;) {
      if (cancel()) return 'cancel';
      beat(); const L = (first && await first) || await look(); first = null;
      if (!L) { if (++looks >= 3) { looks = 0; await off(); return 'ok'; } await nap(2500); continue; }   // PowerShell na chale = purana tareeqa: bhej do
      looks = 0;
      if (!L.length || (L.length === 1 && !BAD.test(L[0].st))) { await off(); return 'ok'; }
      const t = now() - movedAt; if (t < STUCK_SHOW) await off();
      else {
        const w = await why(L);
        if (!shown) { shown = true; log(`⚠️ Label printer ruka: ${w.txt} [${w.raw}]`); await stuck(w.txt); if (!resumed) { resumed = true; await ps(`Get-PrintJob -PrinterName ${psq(printer())} -ErrorAction SilentlyContinue | Where-Object { [string]$_.JobStatus -match 'Paused' } | Resume-PrintJob -ErrorAction SilentlyContinue`); } }
        if (t > limitOf(w)) {
          const mins = Math.round(t / 60000), had = own(); log(`🧹 ${mins} min se atki line saaf [${w.raw}]`);
          const n = await clean(null, w.txt); if (had) { await off(); return { lost: lastLost.get(id) || 0 }; }
          if (!n || ++cleaned >= 2) { await off(); return Error(`Printer ${mins} min se ruka — ${w.txt}`); }
        }
      }
      await nap(2500);
    }
  }
  // koi hukum na chal raha ho aur aakhri hisse line mein phanse hon (pehle: 'chhap gaye' likha aata tha, agle hukum tak kisi ko pata nahi)
  let idleSaid = false;
  async function idle() {
    if (!fly.size) return; const L = await look(); if (!L || !fly.size) { idleSaid = false; return; }
    const t = now() - movedAt; if (t < STUCK_SHOW) { idleSaid = false; return; } const w = await why(L);
    if (!idleSaid) { idleSaid = true; log(`⚠️ Aakhri label line mein ruke: ${w.txt} [${w.raw}]`); }
    if (t > limitOf(w)) { log(`🧹 atki line saaf (koi hukum nahi chal raha) [${w.raw}]`); await clean(null, w.txt); idleSaid = false; }
  }
  return { name, drop, look, ready, clean, idle, flying: () => fly.size };
};
