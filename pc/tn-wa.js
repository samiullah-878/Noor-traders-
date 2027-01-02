// =========================================================
//  tn-wa.js  v1.4 (2027-01-02): find(wid) = kis note ki tasveer thi (group mein us par '+p' = ek parchi, ek-parchi.js) · grp() = notes wala group.
//  tn-wa.js  v1.3 (2026-12-29): note badla gaya = tasveer / PDF / likhai par 'note 901 ki jagah' (o.old) · onCancel = WhatsApp se cancel hua note: 'maal mat dein' (jis jis ko note gaya tha).
//  tn-wa.js  v1.2 (2026-12-22, malik: 'Transfer notes ki bhi picture bana do same aisi' · 'de diya wala khatam kar do, ab zaroorat nahi' · 'Dono tick khatam'):
//    🖼 note bante hi URDU TASVEER (gate-pic tnPics) — SIRF KHABAR: na 1 / 2, na 'de diya', na 'mil gaya', na lene wale ko alag paigham.
//    Group chuna (tnWa.g) = ek tasveer group mein. Warna dene wali + lene wali jagah ke number ko ek ek (lene wale ko 'baqi' stock nahi — sirf dene wale / group ko).
//    9 se zyada item = 2-3 tasveerein · 40 se zyada = lines wali PDF · tasveer na bane = purani likhai (5 tak) / PDF. Jawab '1' / '2' ab kuch nahi karta (transferChecks / transferGive par koi likhai nahi).
//  v1.1 (2026-12-02): 👥 group. v1.0 (2026-12-02): note WhatsApp par (5 tak likhai, zyada PDF · bacha stock sirf godam ka) + reply 1 / 2 (ab khatam).
//  Setting: blueAccess/tnWa {on, m: [{b: branch id, n: naam, p: number}], g, gn} (app ⇄ Transfer ⋮ 📲 TN WhatsApp — sirf malik). Haal: blueAccess/tnWaSt.
//  onNew(o) — transfer-sync.js (TN banate hi, app ka ho ya POS ka): waOut 'tn-<key>-g' / 'tn-<key>-<number>' (pehle safhe '-s1', '-s2'). create() = dohra kabhi nahi.
//  'Sirf hisaab' note par paigham nahi. Gahak ko kabhi nahi (sirf setting ka group / number). Khareed rate / nafa kabhi nahi. AI nahi.
// =========================================================
const PL = require('./pdf-lines.js');
let GPIC = null; try { GPIC = require('./gate-pic.js'); } catch {}
const VER = '1.4';
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d; return d; };
const isMob = p => /^03\d{9}$/.test(String(p || ''));
const tnNo = s => String(s || '').replace(/^0+/, '') || '?';
const LIM = 5;   // malik: 5 tak likhai, zyada = PDF
const stamp = ms => { const x = new Date(Number(ms) || Date.now()), h = x.getHours() % 12 || 12; return `${String(x.getDate()).padStart(2, '0')}-${String(x.getMonth() + 1).padStart(2, '0')}-${x.getFullYear()} ${h}:${String(x.getMinutes()).padStart(2, '0')} ${x.getHours() < 12 ? 'am' : 'pm'}`; };
// rows (rj) = [[e English naam, u Urdu naam, q tadad, pk packet, b bacha], …]
function noteText(tn, rows, baqi) {
  const L = [`📦 *Transfer note #${tnNo(tn.no)}*${tn.old ? ` (purana ${tnNo(tn.old)} ki jagah)` : ''}`, `${tn.fn} ➜ ${tn.tnm}`, ''];
  rows.forEach((r, i) => { L.push(`${i + 1}. ${r[1] || r[0]}`); if (r[1]) L.push(`   ${r[0]}`); L.push(`   *${r[2]}*${r[3] && / \+ /.test(r[3]) ? ` (${r[3]})` : ''}${baqi && r[4] != null && r[4] !== '' ? ` · ab ${tn.gn} mein *${r[4]}*` : ''}`); });
  return L.join('\n');
}
function pdfOf(tn, rows, baqi) {
  const cols = [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 30 }, { h: 'Transfer', w: 15, r: 1 }, { h: 'Packet', w: 12 }];
  if (baqi) cols.push({ h: `${PL.asc(tn.gn) || 'Godam'} mein bacha`.slice(0, 22), w: 14, r: 1 });
  const body = rows.map((r, i) => { const a = [String(i + 1), r[0], r[2], r[3] || '']; if (baqi) a.push(r[4] == null ? '' : String(r[4])); return a; });
  const neg = new Set(); if (baqi) rows.forEach((r, i) => { if (/^-/.test(String(r[4] || ''))) neg.add(i); });
  return PL.make({
    title: `NOOR TRADERS - TRANSFER NOTE #${tnNo(tn.no)}`,
    sub: [`${PL.asc(tn.fn)} -> ${PL.asc(tn.tnm)}   -   ${stamp(tn.ia)}${tn.old ? `   -   PURANA NOTE ${tnNo(tn.old)} KI JAGAH` : ''}`],
    blocks: [{ cols, rows: body, bold: neg }],
    foot: [`Items: ${rows.length}` + (baqi ? `   -   Bacha = ${PL.asc(tn.gn)} ka stock is transfer ke BAAD (minus = system mein kam)` : '')],
  });
}
const capOf = (tn, n) => [`📦 *Transfer note #${tnNo(tn.no)}*${tn.old ? ` (purana ${tnNo(tn.old)} ki jagah)` : ''} — ${n} items (list PDF mein)`, `${tn.fn} ➜ ${tn.tnm}`].join('\n');
module.exports = function make({ biz, log = () => {}, FieldValue }) {
  const BA = biz.collection('blueAccess'), Q = biz.collection('waOut');
  let cfg = { on: false, m: [], g: '', gn: '' };
  const grpOk = g => /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(String(g || ''));
  try { BA.doc('tnWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; cfg = { on: d.on === true, m: (Array.isArray(d.m) ? d.m : []).map(a => ({ b: Number(a && a.b) || 0, n: String((a && a.n) || '').slice(0, 30), p: normPh(a && a.p) })).filter(a => a.b && isMob(a.p)).slice(0, 40), g: grpOk(d.g) ? String(d.g) : '', gn: String(d.gn || '').slice(0, 60) }; }, e => log('⚠️ tnWa: ' + e.message)); } catch (e) { log('⚠️ tnWa: ' + e.message); }
  const nums = b => cfg.m.filter(a => a.b === Number(b));
  const st = x => BA.doc('tnWaSt').set({ ...x, at: Date.now(), v: VER }, { merge: true }).catch(() => {});
  const put = (id, x) => Q.doc(id).create({ st: 'new', at: Date.now(), eid: id, kind: 'tn', ...x }).then(() => true).catch(e => { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) log('⚠️ waOut ' + id + ': ' + e.message); return false; });
  const safe = k => String(k || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 30);
  const busy = new Set();
  // ek tasveer (ya safhe) -> har jagah. aakhri safha = asal id, pehle wale '-s1', '-s2'
  async function send(list, tn, rows) {
    const L = []; for (const a of list) { let had = false; try { had = (await Q.doc(a.id).get()).exists; } catch {} if (!had) L.push(a); }   // pehle ja chuka = tasveer bhi nahi banti
    if (!L.length) return { n: 0, pics: 0, err: '' };
    const made = new Map(), t0 = Date.now(); let n = 0, err = '';
    for (const a of L) {
      if (!made.has(a.baqi)) {
        let pr = { im: [], err: 'gate-pic nahi' }; if (rows.length > ((GPIC && GPIC.TN_MAX) || 40)) pr = { im: [], err: '' }; else if (GPIC && GPIC.tnPics) pr = await GPIC.tnPics(tn, rows, a.baqi);
        if (!pr.im.length && pr.err) { err = pr.err; log(`🖼 TN #${tnNo(tn.no)} ki tasveer nahi bani — likhai / PDF: ${pr.err}`); }
        made.set(a.baqi, pr.im.length ? pr.im.map((im, i) => ({ im, tl: 1, txt: '', qt: `📦 ٹرانسفر نوٹ ${tnNo(tn.no)}`, at: t0 + i })) : rows.length > LIM ? [{ doc: pdfOf(tn, rows, a.baqi), fn: `TN-${tnNo(tn.no)}.pdf`, txt: capOf(tn, rows.length) }] : [{ txt: noteText(tn, rows, a.baqi) }]);
      }
      const P = made.get(a.baqi); let ok = false;
      for (let i = 0; i < P.length; i++) ok = await put(i === P.length - 1 ? a.id : `${a.id}-s${i + 1}`, { ...a.x, ts: 'i', tn: { k: tn.k, id: tn.id, no: tn.no }, ...P[i] });
      if (ok) n++;
    }
    const f = made.get(L[0].baqi) || []; return { n, pics: f[0] && f[0].im ? f.length : 0, err };
  }
  // (1) transfer-sync: o = {key, id, no, f, t, fn, tnm, at, rows: [[e,u,q,pk,b]], gn, note}
  async function onNew(o) {
    try {
      if (!cfg.on || !o || !o.key || !Array.isArray(o.rows) || !o.rows.length) return 0;
      if (/sirf\s*hisaa?b/i.test(String(o.note || ''))) return 0;   // ⚖️ stock theek / ginti farq ka note — maal hila nahi
      const rows = o.rows.slice(0, 200).map(r => [String(r[0] || '').slice(0, 80), String(r[1] || '').slice(0, 80), String(r[2] || '').slice(0, 30), String(r[3] || '').slice(0, 80), r[4] == null ? '' : String(r[4]).slice(0, 30)]);
      const tn = { k: String(o.key), id: Number(o.id) || 0, no: String(o.no || ''), f: Number(o.f) || 0, t: Number(o.t) || 0, fn: String(o.fn || ('Godam ' + o.f)).slice(0, 40), tnm: String(o.tnm || ('Godam ' + o.t)).slice(0, 40), ia: Number(o.at) || Date.now(), n: rows.length, gn: String(o.gn || o.fn || 'Godam').slice(0, 40), ...(o.old ? { old: String(o.old).slice(0, 20) } : {}) };
      if (busy.has(tn.k)) return 0; busy.add(tn.k); if (busy.size > 300) busy.delete(busy.values().next().value);   // app + POS watcher ek hi note = ek dafa
      const id = 'tn-' + safe(tn.k), G = nums(tn.f), R = nums(tn.t).filter(a => !G.some(x => x.p === a.p));
      const list = cfg.g ? [{ id: id + '-g', baqi: true, x: { grp: cfg.g, nm: cfg.gn || 'Group' } }]
        : [...G.map(a => ({ id: `${id}-${a.p}`, baqi: true, x: { to: a.p, nm: a.n || 'Godam' } })), ...R.map(a => ({ id: `${id}-${a.p}`, baqi: false, x: { to: a.p, nm: a.n || 'Dukan' } }))];
      if (!list.length) return 0;
      const t0 = Date.now(), o2 = await send(list, tn, rows), n = o2.n;
      if (n) { log(`📦📲 TN #${tnNo(tn.no)} WhatsApp par — ${cfg.g ? '👥 ' + (cfg.gn || 'group') : n + ' number'}${o2.pics ? ` 🖼${o2.pics} ${((Date.now() - t0) / 1000).toFixed(1)} s` : ''}`); st({ k: tn.k, no: tn.no, sent: n, to: cfg.g ? 'grp' : 'num', pics: o2.pics, g: '', r: '', err: o2.err ? 'tasveer nahi bani, likhai gayi: ' + o2.err.slice(0, 80) : '' }); }
      return n;
    } catch (e) { log('⚠️ TN WhatsApp: ' + e.message); st({ err: String(e.message || e).slice(0, 120) }); return 0; }
  }
  // v1.3: note cancel (sirf WhatsApp se, transfer-sync) — sirf wahan jahan us note ki tasveer gayi thi
  async function onCancel(o) {
    if (!cfg.on || !o || !o.id) return 0; const id = 'tn-' + safe('T' + o.id), txt = `❌ *ٹرانسفر نوٹ ${tnNo(o.no)} کینسل ہو گیا*\nمال مت دیں`; let n = 0;
    const L = cfg.g ? [{ s: 'g', x: { grp: cfg.g, nm: cfg.gn || 'Group' } }] : cfg.m.map(a => ({ s: a.p, x: { to: a.p, nm: a.n || 'Godam' } }));
    for (const a of L) { let had = false; try { had = (await Q.doc(`${id}-${a.s}`).get()).exists; } catch {} if (had && await put(`tnx-${safe('T' + o.id)}-${a.s}`, { ...a.x, ts: 'x', txt })) n++; }
    if (n) log(`📦📲 TN #${tnNo(o.no)} cancel ki khabar gayi`); return n;
  }
  // (2) wa-out: TN ke paigham par reply '1' / '2' — v1.2: tick system khatam, kuch nahi likhte (true = yeh usi ka tha, koi aur hissa ise na uthaye)
  const WID = new Set(), WT = new Map(), wtOf = d => d && d.kind === 'tn' && d.tn ? { id: Number(d.tn.id) || 0, no: String(d.tn.no || ''), at: Number(d.at) || 0, grp: String(d.grp || '') } : null;
  async function find(sid) { sid = String(sid || ''); if (!sid) return null; if (WT.has(sid)) return WT.get(sid); try { const q = await Q.where('wid', '==', sid).limit(1).get(); return q.empty ? null : wtOf(q.docs[0].data() || {}); } catch (e) { log('⚠️ TN tasveer: ' + e.message); return null; } }   // v1.4
  function sent(wid, d) { if (!wid || !d || d.kind !== 'tn') return; const wt = wtOf(d); if (wt) { WT.set(String(wid), wt); if (WT.size > 400) WT.delete(WT.keys().next().value); } WID.add(String(wid)); if (WID.size > 400) WID.delete(WID.values().next().value); }
  async function reply(m, c, tx) {
    if (!/^\s*[12]\s*$/.test(String(tx || ''))) return false;
    const ctx = c && c.extendedTextMessage && c.extendedTextMessage.contextInfo, sid = String((ctx && ctx.stanzaId) || ''); if (!sid) return false;
    let mine = WID.has(sid);
    if (!mine) { try { const q = await Q.where('wid', '==', sid).limit(1).get(); mine = !q.empty && (q.docs[0].data() || {}).kind === 'tn'; } catch (e) { log('⚠️ TN jawab: ' + e.message); } }
    if (mine) log('📦 TN par reply ' + String(tx).trim() + ' — tick system khatam, kuch nahi kiya');
    return mine;
  }
  return { onNew, onCancel, reply, sent, find, grp: () => cfg.g, VER, _t: { noteText, pdfOf, capOf } };
};
module.exports._t = { noteText, pdfOf, capOf, normPh };
