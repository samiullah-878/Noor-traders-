// =========================================================
//  tn-wa.js  v1.1 (2026-12-02, malik: 'transfer note ke liye group chunne ka option — group chunein, us mein jaye'): 👥 tnWa.g (group ka jid) ho to
//    dono paigham (dene wala + lene wala) SIRF us group mein (numbers par nahi) — 'tn-<key>-g' / 'tnr-<key>-g'. Group mein usi paigham par reply 1 / 2 =
//    group ka KOI BHI member (naam pushName se, wa-out grpFrom / grpName) — sirf jab paigham isi group mein gaya ho. Jawab bhi group mein ('👤 naam — …').
//  tn-wa.js  v1.0 (2026-12-02) — 📦 TRANSFER NOTE WHATSAPP PAR (malik: "godam 1 / 2 / 3 ki setting mein WhatsApp number · transfer note
//    bante hi paigham · 5 tak items likhai, 5 se zyada PDF · bacha hua stock sirf godam ka ('5 transfer · ab godam mein -10') · reply mein
//    gate pass ki tarah 1 = dukan ke larke ko paigham · wo bhi 1 likhe = 'Aane wala maal' se hat jaye").
//  Setting: blueAccess/tnWa {on, m: [{b: branch id, n: naam, p: number}]} (app ⇄ Transfer ⋮ 📲 TN WhatsApp — sirf malik).
//  Do hisse, ek file:
//   (1) onNew(o) — transfer-sync.js (TN banate hi, app ka ho ya POS ka): nikalne wali jagah (o.f) ke numbers ko waOut 'tn-<key>-<number>'
//       {kind 'tn', ts 'g', tn {…}} · un ka number na ho = seedha lene wali jagah (o.t) ke numbers ko ts 'r'. create() = dohra kabhi nahi.
//   (2) reply(m, c, tx, s, x) — wa-out.js: SIRF usi paigham par REPLY mein '1' / '2', SIRF jis number ko woh paigham gaya tha:
//       g 1 = transferChecks/<key>G (de diya) + transferGive (sab items) → lene wali jagah ke numbers ko 'tnr-<key>-<number>' (ts 'r')
//       g 2 = malik ko khabar · r 1 = transferChecks/<key> (mil gaya — app ka 'Aane wala maal' khatam) · r 2 = malik ko khabar.
//  'Sirf hisaab' note par paigham nahi. Gahak ko kabhi nahi (sirf setting ke number). Khareed rate / nafa kabhi nahi. AI nahi.
// =========================================================
const PL = require('./pdf-lines.js');
const VER = '1.1';
const normPh = x => { let d = String(x || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); else if (d.length === 10 && d.startsWith('3')) d = '0' + d; return d; };
const isMob = p => /^03\d{9}$/.test(String(p || ''));
const tnNo = s => String(s || '').replace(/^0+/, '') || '?';
const LIM = 5;   // malik: 5 tak likhai, zyada = PDF
const stamp = ms => { const x = new Date(Number(ms) || Date.now()), h = x.getHours() % 12 || 12; return `${String(x.getDate()).padStart(2, '0')}-${String(x.getMonth() + 1).padStart(2, '0')}-${x.getFullYear()} ${h}:${String(x.getMinutes()).padStart(2, '0')} ${x.getHours() < 12 ? 'am' : 'pm'}`; };
// rows (rj) = [[e English naam, u Urdu naam, q tadad, pk packet, b bacha], …]
function giverText(tn, rows) {
  const L = [`📦 *Transfer note #${tnNo(tn.no)}*`, `${tn.fn} ➜ ${tn.tnm}`, ''];
  rows.forEach((r, i) => { L.push(`${i + 1}. ${r[1] || r[0]}`); if (r[1]) L.push(`   ${r[0]}`); L.push(`   *${r[2]}* transfer${r[4] != null && r[4] !== '' ? ` · ab ${tn.gn} mein *${r[4]}*` : ''}`); });
  L.push('', 'Isi paigham par *reply* mein likhein:', '*1* = maal de diya', '*2* = nahi diya');
  return L.join('\n');
}
function recvText(tn, rows, by) {
  const L = [`📥 *Maal aa raha hai — Transfer note #${tnNo(tn.no)}*`, `${tn.fn} ➜ ${tn.tnm}`];
  if (by) L.push(`✓ De diya: ${by}`);
  L.push('');
  rows.forEach((r, i) => { L.push(`${i + 1}. ${r[1] || r[0]}`); L.push(`   ${r[1] ? r[0] + ' — ' : ''}*${r[2]}*`); });
  L.push('', 'Maal mil jaye to isi paigham par *reply* mein likhein:', '*1* = maal mil gaya', '*2* = nahi mila / kam hai');
  return L.join('\n');
}
function pdfOf(tn, rows, giver, by) {
  const cols = [{ h: '#', w: 3, r: 1 }, { h: 'Item', w: 30 }, { h: 'Transfer', w: 15, r: 1 }, { h: 'Packet', w: 12 }];
  if (giver) cols.push({ h: `${PL.asc(tn.gn) || 'Godam'} mein bacha`.slice(0, 22), w: 14, r: 1 });
  const body = rows.map((r, i) => { const a = [String(i + 1), r[0], r[2], r[3] || '']; if (giver) a.push(r[4] == null ? '' : String(r[4])); return a; });
  const neg = new Set(); if (giver) rows.forEach((r, i) => { if (/^-/.test(String(r[4] || ''))) neg.add(i); });
  return PL.make({
    title: `NOOR TRADERS - TRANSFER NOTE #${tnNo(tn.no)}`,
    sub: [`${PL.asc(tn.fn)} -> ${PL.asc(tn.tnm)}   -   ${stamp(tn.ia)}`, ...(by ? [`De diya: ${PL.asc(by)}`] : [])],
    blocks: [{ cols, rows: body, bold: neg }],
    foot: [`Items: ${rows.length}` + (giver ? `   -   Bacha = ${PL.asc(tn.gn)} ka stock is transfer ke BAAD (minus = system mein kam)` : ''), giver ? 'WhatsApp par isi paigham par reply: 1 = maal de diya, 2 = nahi diya' : 'WhatsApp par isi paigham par reply: 1 = maal mil gaya, 2 = nahi mila / kam hai'],
  });
}
function capOf(tn, n, giver, by) {
  return giver
    ? [`📦 *Transfer note #${tnNo(tn.no)}* — ${n} items (list PDF mein)`, `${tn.fn} ➜ ${tn.tnm}`, '', 'Isi paigham par *reply* mein likhein:', '*1* = maal de diya', '*2* = nahi diya'].join('\n')
    : [`📥 *Maal aa raha hai — Transfer note #${tnNo(tn.no)}* — ${n} items (list PDF mein)`, `${tn.fn} ➜ ${tn.tnm}`, ...(by ? [`✓ De diya: ${by}`] : []), '', 'Maal mil jaye to isi paigham par *reply* mein likhein:', '*1* = maal mil gaya', '*2* = nahi mila / kam hai'].join('\n');
}
module.exports = function make({ biz, log = () => {}, FieldValue }) {
  const BA = biz.collection('blueAccess'), Q = biz.collection('waOut'), TC = biz.collection('transferChecks'), TG = biz.collection('transferGive'), PT = biz.collection('posTransfers');
  let cfg = { on: false, m: [], g: '', gn: '' }, malikNo = '03450412515';
  const grpOk = g => /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(String(g || ''));
  try { BA.doc('tnWa').onSnapshot(s => { const d = (s.exists && s.data()) || {}; cfg = { on: d.on === true, m: (Array.isArray(d.m) ? d.m : []).map(a => ({ b: Number(a && a.b) || 0, n: String((a && a.n) || '').slice(0, 30), p: normPh(a && a.p) })).filter(a => a.b && isMob(a.p)).slice(0, 40), g: grpOk(d.g) ? String(d.g) : '', gn: String(d.gn || '').slice(0, 60) }; }, e => log('⚠️ tnWa: ' + e.message)); } catch (e) { log('⚠️ tnWa: ' + e.message); }
  try { BA.doc('waParchi').onSnapshot(s => { const d = (s.exists && s.data()) || {}; if (Array.isArray(d.prFrom) && isMob(normPh(d.prFrom[0]))) malikNo = normPh(d.prFrom[0]); }, () => {}); } catch {}
  const nums = b => cfg.m.filter(a => a.b === Number(b));
  const st = x => BA.doc('tnWaSt').set({ ...x, at: Date.now(), v: VER }, { merge: true }).catch(() => {});
  const put = (id, x) => Q.doc(id).create({ st: 'new', at: Date.now(), eid: id, kind: 'tn', ...x }).then(() => true).catch(e => { if (!/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) log('⚠️ waOut ' + id + ': ' + e.message); return false; });
  const safe = k => String(k || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 30);
  async function sendTo(list, tn, rows, giver, by, pre) {
    let n = 0;
    const big = rows.length > LIM, pdf = big ? pdfOf(tn, rows, giver, by) : null;
    for (const a of list) {
      const id = `${pre}-${safe(tn.k)}-${a.p}`, x = { to: a.p, nm: a.n || (giver ? 'Godam' : 'Dukan'), ts: giver ? 'g' : 'r', tn: { ...tn, ...(by ? { by } : {}) } };
      if (big) { x.doc = pdf; x.fn = `TN-${tnNo(tn.no)}.pdf`; x.txt = capOf(tn, rows.length, giver, by); } else x.txt = giver ? giverText(tn, rows) : recvText(tn, rows, by);
      if (await put(id, x)) n++;
    }
    return n;
  }
  async function sendGrp(tn, rows, giver, by, pre) {   // v1.1: 👥 ek paigham group mein
    const big = rows.length > LIM, id = `${pre}-${safe(tn.k)}-g`, x = { grp: cfg.g, nm: cfg.gn || 'Group', ts: giver ? 'g' : 'r', tn: { ...tn, ...(by ? { by } : {}) } };
    if (big) { x.doc = pdfOf(tn, rows, giver, by); x.fn = `TN-${tnNo(tn.no)}.pdf`; x.txt = capOf(tn, rows.length, giver, by); } else x.txt = giver ? giverText(tn, rows) : recvText(tn, rows, by);
    return (await put(id, x)) ? 1 : 0;
  }
  // (1) transfer-sync: o = {key, id, no, f, t, fn, tnm, at, rows: [[e,u,q,pk,b]], gn, note}
  async function onNew(o) {
    try {
      if (!cfg.on || !o || !o.key || !Array.isArray(o.rows) || !o.rows.length) return 0;
      if (/sirf\s*hisaa?b/i.test(String(o.note || ''))) return 0;   // ⚖️ stock theek / ginti farq ka note — maal hila nahi
      const rows = o.rows.slice(0, 200).map(r => [String(r[0] || '').slice(0, 80), String(r[1] || '').slice(0, 80), String(r[2] || '').slice(0, 30), String(r[3] || '').slice(0, 40), r[4] == null ? '' : String(r[4]).slice(0, 30)]);
      const tn = { k: String(o.key), id: Number(o.id) || 0, no: String(o.no || ''), f: Number(o.f) || 0, t: Number(o.t) || 0, fn: String(o.fn || ('Godam ' + o.f)).slice(0, 40), tnm: String(o.tnm || ('Godam ' + o.t)).slice(0, 40), ia: Number(o.at) || Date.now(), n: rows.length, gn: String(o.gn || o.fn || 'Godam').slice(0, 40), rj: JSON.stringify(rows) };
      const G = nums(tn.f), R = nums(tn.t);
      let n = 0, to = '';
      if (cfg.g) { n = await sendGrp(tn, rows, true, '', 'tn'); to = 'grp'; }   // v1.1: 👥 group chuna = sirf group
      else if (G.length) { n = await sendTo(G, tn, rows, true, '', 'tn'); to = 'g'; }
      else if (R.length) { n = await sendTo(R, tn, rows, false, '', 'tnr'); to = 'r'; }
      if (n) { log(`📦📲 TN #${tnNo(tn.no)} WhatsApp par — ${to === 'grp' ? '👥 ' + (cfg.gn || 'group') : n + ' number (' + (to === 'g' ? tn.fn : tn.tnm) + ')'}`); st({ k: tn.k, no: tn.no, sent: n, to, err: '' }); }
      return n;
    } catch (e) { log('⚠️ TN WhatsApp: ' + e.message); st({ err: String(e.message || e).slice(0, 120) }); return 0; }
  }
  // (2) wa-out: jawab
  const WID = new Map(), seen = new Set();
  function sent(wid, d) { if (!wid || !d || d.kind !== 'tn' || !d.tn) return; WID.set(String(wid), d); if (WID.size > 400) WID.delete(WID.keys().next().value); }
  async function reply(m, c, tx, s, x) {
    if (!/^\s*[12]\s*$/.test(String(tx || ''))) return false;
    const ctx = c && c.extendedTextMessage && c.extendedTextMessage.contextInfo, sid = String((ctx && ctx.stanzaId) || ''); if (!sid) return false;
    let job = WID.get(sid) || null;
    if (!job) { try { const q = await Q.where('wid', '==', sid).limit(1).get(); if (!q.empty) job = q.docs[0].data() || null; } catch (e) { log('⚠️ TN jawab: ' + e.message); } }
    if (!job || job.kind !== 'tn' || !job.tn) return false;
    const gj = /@g\.us$/.test(String((m.key && m.key.remoteJid) || '')) ? String(m.key.remoteJid) : '';   // v1.1: 👥 group mein jawab
    let from = '', nm = '';
    if (gj) { if (String(job.grp || '') !== gj) return false; from = x.grpFrom ? await x.grpFrom(m, s) : ''; nm = x.grpName ? x.grpName(m, from) : (from || 'Group'); }   // sirf isi group mein gaya paigham · koi bhi member
    else { from = await x.fromNum(m, s); if (!from || from !== normPh(job.to)) return false; nm = String(job.nm || from).slice(0, 30); }   // sirf jis ko woh paigham gaya tha
    const mid = String((m.key && m.key.id) || Date.now()).replace(/[^A-Za-z0-9]/g, '').slice(0, 40); if (seen.has(mid)) return true; seen.add(mid); if (seen.size > 300) seen.delete(seen.values().next().value);
    const tn = job.tn, one = String(tx).trim() === '1', no = tnNo(tn.no);
    const say = t => put('tnx-' + mid, gj ? { grp: gj, nm: cfg.gn || 'Group', txt: `👤 ${nm} — ` + t } : { to: from, nm, txt: t });
    const malik = t => (isMob(malikNo) && malikNo !== from) ? put('tnn-' + mid, { to: malikNo, nm: 'Malik', txt: t }) : Promise.resolve(false);
    let rows = []; try { rows = JSON.parse(String(tn.rj || '[]')) || []; } catch {}
    let ptd = null; try { const p = await PT.doc('T' + tn.id).get(); ptd = p.exists ? (p.data() || null) : null; } catch {}
    if (ptd && ptd.cancelled) { await say(`⛔ *Transfer note #${no}* CANCEL ho chuka hai — maal mat dein / mat lein. Malik se baat karein.`); return true; }
    const base = { transferId: Number(tn.id) || 0, transferNo: String(tn.no || '').slice(0, 40), from: Number(tn.f) || 0, to: Number(tn.t) || 0, issuedAt: Number(tn.ia) || Date.now(), note: '', by: 'wa:' + (from || 'group'), byName: (nm + ' (WhatsApp)').slice(0, 60), device: 'WhatsApp', lines: Math.min(500, Number(tn.n) || rows.length || 0), ts: FieldValue.serverTimestamp() };
    if (job.ts === 'g') {
      if (!one) {
        await say(`✕ *Transfer note #${no}* — NAHI DIYA likh diya. Malik ko khabar chali gayi.\nBaad mein de dein to isi paigham par reply *1*.`);
        await malik(`✕ *Transfer note #${no}* (${tn.fn} ➜ ${tn.tnm}) — ${nm} ne likha: maal NAHI diya.`);
        log(`📦📲 TN #${no} NAHI diya — ${nm}`); return true;
      }
      let had = false; try { await TC.doc(String(tn.k) + 'G').create({ ...base, status: 'diya' }); } catch (e) { if (/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) had = true; else { log('⚠️ TN de diya: ' + e.message); await say('✕ Abhi likh nahi saka (' + String(e.message || e).slice(0, 60) + ') — thori der baad dobara reply 1.'); return true; } }
      try { const n = Math.max(rows.length, Array.isArray(ptd && ptd.lines) ? ptd.lines.length : 0, 1), g = {}; for (let i = 0; i < Math.min(n, 200); i++) g[String(i)] = Date.now(); await TG.doc(String(tn.k)).set({ g, nm: nm.slice(0, 60), t: Number(tn.ia) || 0, from: base.from, to: base.to, at: FieldValue.serverTimestamp() }, { merge: true }); } catch (e) { log('⚠️ TN transferGive: ' + e.message); }
      const useG = !!(gj || cfg.g), R = useG ? [] : nums(tn.t); let n2 = 0;
      if (useG && cfg.g) n2 = await sendGrp({ ...tn }, rows, false, nm, 'tnr'); else if (R.length) n2 = await sendTo(R, { ...tn }, rows, false, nm, 'tnr');   // v1.1: 👥 group = lene wale ka paigham bhi group mein
      await say(`✅ *Transfer note #${no}* — ${had ? 'pehle se DE DIYA likha tha' : 'DE DIYA likh diya'} (${rows.length} item).\n${useG ? (cfg.g ? (n2 ? `📲 Group mein ${tn.tnm} ke liye "maal aa raha hai" paigham — lene wala usi par reply 1.` : `📲 ${tn.tnm} ka paigham group mein pehle hi ja chuka.`) : `⚠️ Group setting se hat gaya — ${tn.tnm} wala app se ✓ kare.`) : R.length ? (n2 ? `📲 ${tn.tnm} ke larke ko paigham chala gaya.` : `📲 ${tn.tnm} ko paigham pehle hi ja chuka.`) : `⚠️ ${tn.tnm} ka number setting mein nahi — larka app se ✓ kare.`}`);
      log(`📦📲 TN #${no} de diya — ${nm}${n2 ? ' · lene wale ko ' + n2 : ''}`); st({ k: tn.k, no: tn.no, g: nm });
      return true;
    }
    if (!one) {
      await say(`✕ *Transfer note #${no}* — malik ko khabar chali gayi ke maal nahi mila / kam hai.\nMaal theek mil jaye to isi paigham par reply *1*.`);
      await malik(`⚠️ *Transfer note #${no}* (${tn.fn} ➜ ${tn.tnm}) — ${nm} ne likha: maal NAHI mila / KAM hai.`);
      log(`📦📲 TN #${no} nahi mila — ${nm}`); return true;
    }
    try { await TC.doc(String(tn.k)).create({ ...base, status: 'ok', note: 'WhatsApp' }); }
    catch (e) { if (/already exists|ALREADY_EXISTS/i.test(String(e.message || e))) { await say(`✓ *Transfer note #${no}* pehle se check ho chuka hai.`); return true; } log('⚠️ TN mil gaya: ' + e.message); await say('✕ Abhi likh nahi saka (' + String(e.message || e).slice(0, 60) + ') — thori der baad dobara reply 1.'); return true; }
    await say(`✅ *Transfer note #${no}* — MAAL MIL GAYA likh diya (${rows.length} item). App ke "Aane wala maal" se hat gaya.`);
    log(`📦📲 TN #${no} mil gaya — ${nm}`); st({ k: tn.k, no: tn.no, r: nm });
    return true;
  }
  return { onNew, reply, sent, VER, _t: { giverText, recvText, pdfOf, capOf } };
};
module.exports._t = { giverText, recvText, pdfOf, capOf, normPh };
