// =========================================================
//  pur-wa.js  v1.1 (2026-12-04): Khareed / Bechna khane mein carton item ka 1 piece ka rate bhi ('pc …', agli line).
//  pur-wa.js  v1.0 (2026-12-02) — 🛒 PURCHASE BILL WHATSAPP GROUP MEIN (malik: "purchase bill bhi group mein PDF ki shakal mein jaye ·
//    lazmi default · gate pass / transfer note ke liye group chunne ka option")
//  transfer-sync ka purchase watcher (purchase-parchi.js createWatcher onBill / onGone) har naya / badla / mita bill yahan deta hai
//  (thermal parchi chhape ya na chhape) -> waOut pu-<PurchaseID>-<n> {grp, doc: lines wali PDF (pdf-lines), fn, txt} -> wa-out.js
//  dukan ke Business number se group mein. Mita / cancel = pux-<PurchaseID> chhota paigham (sirf jis bill ki PDF gayi thi).
//  Setting: blueAccess/purWa {on, g (group ka jid), gn (naam), rt} — app Purchase ⋮ "📲 Purchase WhatsApp" (sirf malik).
//    on false = band · g na ho = kuch nahi jata · rt = khareed rate, bechna, nafa, raqam bhi PDF mein (default BAND — group mein larke hain).
//  Haal: blueAccess/purWaSt {at, no, n, err, v}. Dohra kabhi nahi: waOut ka doc id (create). AI nahi.
// =========================================================
const PL = require('./pdf-lines.js');
const VER = '1.0';
const grpOk = g => /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(String(g || ''));
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function kulOf(bill, PP) {   // purchase-parchi jaisa: poore ctn + khule pcs
  let ctn = 0, loose = 0;
  for (const l of bill.lines) { const pk = Number(l.pack) || 0; if (pk > 1) { const c = Math.floor(l.qtyPcs / pk + 1e-9); ctn += c; loose += Math.round((l.qtyPcs - c * pk) * 1000) / 1000; } else loose += Number(l.qtyPcs) || 0; }
  return `${PP.nf(ctn)} ctn${loose ? ' + ' + PP.nf(loose) + ' pcs' : ''}`;
}
function pdfOf(bill, kind, n, rows, rt, PP, changes) {
  const cols = rt
    ? [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 26 }, { h: 'Tadad', w: 14 }, { h: 'Godam', w: 11 }, { h: 'Khareed', w: 9, r: 1 }, { h: 'Bechna', w: 8, r: 1 }, { h: 'Nafa', w: 12 }, { h: 'Raqam', w: 10, r: 1 }]
    : [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 34 }, { h: 'Tadad', w: 18 }, { h: 'Godam', w: 14 }];
  const body = rows.map((r, i) => {
    const l = bill.lines[i] || {}, q = String(r.b || '').split(' · '), a = [String(i + 1), r.n, q[0] || '', q.slice(1).join(' ') || ''];
    if (rt) a.push(r.p ? r.a + ' pc ' + r.p : r.a, r.q ? r.s + ' pc ' + r.q : r.s, String(r.z || '').replace(/^nafa /, ''), PP.money(l.amount || 0));   // v1.1: carton item = ctn rate + neeche 'pc' rate (khana khud agli line)
    return a;
  });
  const bad = new Set(); rows.forEach((r, i) => { if (/GHAATA|KAM/.test(String(r.z || ''))) bad.add(i); });
  const blocks = [];
  if (kind === 'badla' && Array.isArray(changes) && changes.length) blocks.push({ t: 'TABDEELI (pichle bill se): ' + changes.slice(0, 12).join(' | '), b: true });
  blocks.push({ cols, rows: body, bold: rt ? bad : new Set() });
  return PL.make({
    title: `NOOR TRADERS - PURCHASE BILL #${String(bill.no || '').replace(/^0+/, '') || bill.id}${kind === 'badla' ? ` - BADLA HUA (${n})` : ''}`,
    sub: [`Supplier: ${PL.asc(bill.party)}${bill.invoice ? '   -   Supplier bill #' + PL.asc(bill.invoice) : ''}`, `${PP.stampOf(bill.date)}${bill.who ? '   -   Daala: ' + PL.asc(bill.who) : ''}`],
    blocks,
    foot: [`Items: ${rows.length}   -   Kul: ${kulOf(bill, PP)}` + (rt ? `   -   NET Rs ${PP.money(bill.net)}` : ''), 'Maal gin kar check karein. Kam / zyada ho to malik ko batayein.'],
  });
}
function capOf(bill, kind, n, rows, rt, PP) {
  const no = String(bill.no || '').replace(/^0+/, '') || bill.id;
  return [`🛒 *Purchase bill #${no}*${kind === 'badla' ? ` — BADLA HUA (${n})` : ''}`, `🏭 ${bill.party || '—'}`, `📦 ${rows.length} item · ${kulOf(bill, PP)}`, ...(rt ? [`💰 NET Rs ${PP.money(bill.net)}`] : []), '(poori list PDF mein)'].join('\n');
}
module.exports = function make({ biz, log = () => {}, PP }) {
  const BA = biz.collection('blueAccess'), Q = biz.collection('waOut');
  let cfg = { on: false, g: '', gn: '', rt: false }, day = '', cnt = 0;
  try { BA.doc('purWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; cfg = { on: d.on !== false && grpOk(d.g), g: grpOk(d.g) ? String(d.g) : '', gn: String(d.gn || '').slice(0, 60), rt: d.rt === true }; }, e => log('⚠️ purWa: ' + e.message)); } catch (e) { log('⚠️ purWa: ' + e.message); }
  const st = x => BA.doc('purWaSt').set({ ...x, at: Date.now(), v: VER }, { merge: true }).catch(() => {});
  const put = (id, x) => Q.doc(id).create({ st: 'new', at: Date.now(), eid: id, kind: 'pur', ...x }).then(() => true).catch(e => { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) log('⚠️ waOut ' + id + ': ' + e.message); return false; });
  async function onBill(bill, kind, n, o = {}) {
    if (!cfg.on || !cfg.g || !bill || !Array.isArray(bill.lines) || !bill.lines.length || !PP) return false;
    try {
      const minNafa = Number(o.minNafa) >= 0 ? Number(o.minNafa) : 3; PP.analyse(bill, minNafa);
      const rows = PP.itemRows(bill, minNafa), rt = cfg.rt === true;
      const id = `pu-${Number(bill.id) || String(bill.no).replace(/\D/g, '')}-${Math.max(1, Number(n) || 1)}`;
      const ok = await put(id, { grp: cfg.g, nm: cfg.gn || 'Group', doc: pdfOf(bill, kind, n, rows, rt, PP, o.changes), fn: `Purchase-${String(bill.no || bill.id).replace(/[^A-Za-z0-9]/g, '')}.pdf`, txt: capOf(bill, kind, n, rows, rt, PP), pu: Number(bill.id) || 0 });
      if (ok) { const d = dayOf(Date.now()); if (d !== day) { day = d; cnt = 0; } cnt++; log(`🛒📲 purchase #${bill.no} (${kind}) group "${cfg.gn || cfg.g}" mein — ${rows.length} item`); st({ no: String(bill.no || ''), kind, n: cnt, d: day, err: '' }); }
      return ok;
    } catch (e) { log('⚠️ purchase WhatsApp: ' + e.message); st({ err: String(e.message || e).slice(0, 120) }); return false; }
  }
  async function onGone(info, cancel) {
    if (!cfg.on || !cfg.g || !info || !info.id) return false;
    try {
      const was = await Q.doc(`pu-${Number(info.id)}-1`).get(); if (!was.exists) return false;   // sirf jis bill ki PDF group mein gayi thi
      const no = String(info.no || '').replace(/^0+/, '') || info.id;
      return await put(`pux-${Number(info.id)}`, { grp: cfg.g, nm: cfg.gn || 'Group', txt: `⛔ *Purchase bill #${no}* ${cancel ? 'CANCEL ho gaya' : 'POS se MITA diya gaya'}\n🏭 ${info.party || '—'} · ${Number(info.items) || 0} item${cfg.rt ? ` · Rs ${PP.money(info.net || 0)}` : ''}` });
    } catch (e) { log('⚠️ purchase WhatsApp (mita): ' + e.message); return false; }
  }
  return { onBill, onGone, VER, get cfg() { return cfg; } };
};
module.exports._t = { pdfOf, capOf, kulOf, grpOk };
