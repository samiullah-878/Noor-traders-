// bank-sms.js — v2.99.33 (2026-10-11): HBL ke SMS (paise AAYE) aur email (paise GAYE) parhna — seedhe qaide (regex), AI nahi.
// Malik ke asli namoone:
//  SMS  "PKR 15,700.00 received from USAMA USAM TMFB in your HBL A/C on 08/10/2026 16:38:44 via Raast TXN ID 3886751634051008."
//  SMS  "PKR 2,200.00 received from ZEESHAN AZEEM IBAN in your HBL A/C via your Raast ID on 08/10/2026 17:32:10 TXN ID SM08173159953..."
//  SMS  "Your HBL A/C 0257*****46303 has been credited with PKR 671,000.00 on 08/10/2026 via Cash Deposit in 0257 Branch."
//  EMAIL "HBL Mobile | Transfer to Other Bank": Amount PKR 72,500 · Receiver Account Title SALMAN SHEHZAD · Receiver Bank Name Meezan Bank Limited
//        · From Account Title Noor Traders · Date and Time 11-Oct-2026 16:10 · Channel via Raast · Transaction ID 1270380499
// Natija: { ok, dir:'in'|'out', amt (paise), name, bank, via, kind:'cash'|'party', day 'YYYY-MM-DD', time 'HH:MM', txn, acct }
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const BANK_TAIL = { IBAN: '', TMFB: 'Telenor Microfinance (Easypaisa)', EP: 'Easypaisa', EASYPAISA: 'Easypaisa', JAZZCASH: 'JazzCash', JC: 'JazzCash', MMBL: 'Mobilink (JazzCash)', HBL: 'HBL', UBL: 'UBL', MCB: 'MCB', ABL: 'Allied', BAFL: 'Bank Alfalah', MEEZAN: 'Meezan', NBP: 'NBP', SADAPAY: 'SadaPay', NAYAPAY: 'NayaPay', KONNECT: 'HBL Konnect', BOP: 'Bank of Punjab' };
const p2 = n => String(n).padStart(2, '0');
const amtOf = s => { const m = String(s || '').match(/(?:PKR\.?|Rs\.?)\s*([\d,]+(?:\.\d{1,2})?)/i); return m ? Math.round(Number(m[1].replace(/,/g, '')) * 100) : 0; };
function whenOf(t) {
  let m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?)?/);   // 08/10/2026 16:38:44 (din/mahina/saal)
  if (m) return { day: `${m[3]}-${p2(m[2])}-${p2(m[1])}`, time: m[4] ? `${p2(m[4])}:${m[5]}` : '' };
  m = t.match(/(\d{1,2})[-\s]([A-Za-z]{3})[A-Za-z]*[-\s,]+(\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?/);   // 11-Oct-2026 16:10
  if (m && MON[m[2].toLowerCase()]) return { day: `${m[3]}-${p2(MON[m[2].toLowerCase()])}-${p2(m[1])}`, time: m[4] ? `${p2(m[4])}:${m[5]}` : '' };
  return { day: '', time: '' };
}
// "USAMA USAM TMFB" -> naam "USAMA USAM", bank "Telenor Microfinance (Easypaisa)"
// v2.99.75: Raast / IBFT mein naam ke saath bank ka BIC code ("Noor Traders HABBPKKARTG") — pehle 4 harf = bank
const BIC = { HABB: 'HBL', UNIL: 'UBL', BPUN: 'Bank of Punjab', MEZN: 'Meezan', ALFH: 'Bank Alfalah', MUCB: 'MCB', ABPA: 'Allied', NBPA: 'NBP', MPBL: 'Habib Metro', FAYS: 'Faysal', SCBL: 'Standard Chartered', BKIP: 'BankIslami', DUIB: 'Dubai Islamic', JSBL: 'JS Bank', SONE: 'Soneri', BAHL: 'Habib Metro', SMBC: 'Summit', TMFB: 'Easypaisa', MMBL: 'JazzCash', NAYA: 'NayaPay', SADA: 'SadaPay', KHYB: 'Bank of Khyber', SNDB: 'Sindh Bank', ASCM: 'Askari', AKBL: 'Askari' };
function splitName(raw) {
  const w = String(raw || '').replace(/\s+/g, ' ').trim().split(' ');
  let bank = '';
  if (w.length > 1 && /^[A-Z]{4}PK[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(w[w.length - 1])) { const c = w.pop(); bank = BIC[c.slice(0, 4)] || c.slice(0, 4); return { name: w.join(' ').trim(), bank }; }   // v2.99.75: BIC
  if (w.length > 1) { const last = w[w.length - 1].toUpperCase().replace(/[^A-Z]/g, ''); if (last in BANK_TAIL) { bank = BANK_TAIL[last]; w.pop(); } }
  return { name: w.join(' ').trim(), bank };
}
const lineVal = (t, label) => { const m = t.match(new RegExp(label + '\\s*[:\\-]?\\s*([^\\n\\r]+)', 'i')); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };

// v2.608.0: Alfalah ka FT number khud din batata hai (FT + saal 26 + saal ka 362wa din = 28 Dec 2026) — SMS mein tareekh na ho to yehi. Notification par nahi (us ka waqt alag se aata hai)
const ftDay = x => { const a = String(x || '').match(/^FT(\d{2})(\d{3})/i), n = a ? Number(a[2]) : 0; return n >= 1 && n <= 366 ? new Date(Date.UTC(2000 + Number(a[1]), 0, n)).toISOString().slice(0, 10) : ''; };
export function parseBank(text, src = 'sms', subj = '') {
  const t = String(text || '').replace(/ /g, ' '), out = { ok: false, dir: '', amt: 0, name: '', bank: '', via: '', kind: 'party', day: '', time: '', txn: '', acct: '', src };
  if (!t.trim()) return out;
  Object.assign(out, whenOf(t));
  out.txn = (t.match(/(?:TXN|Transaction)\s*(?:ID|No\.?|#)?\s*[:\-]?\s*([A-Z0-9]{6,})/i) || [])[1] || '';
  out.acct = (t.match(/A\/C\s*([0-9*]{6,})/i) || t.match(/From\s+Account\s+(?:No|Number)\.?\s*(?:\/\s*IBAN)?\s*[:\-]?\s*(?:PK\d\d[A-Z]{4})?([0-9*]{6,})/i) || [])[1] || '';   // v2.99.59: email ka "From Account No. /IBAN" bhi
  const via = t.match(/via\s+(?:your\s+)?(Raast(?:\s+ID)?|IBFT|Cash Deposit|Cheque(?: Deposit)?|ATM|Mobile|Internet Banking|[A-Za-z][A-Za-z ]{1,25}?)(?=\s+(?:in|on|TXN|from|to)\b|[.,\n]|$)/i);
  if (via) out.via = via[1].replace(/\s+ID$/i, '').trim();
  // ---- v2.99.74 🔔 HBL Mobile app ki LIVE NOTIFICATION (MacroDroid: "{not_title} — {notification}") — email / SMS se pehle ----
  //  "Transaction Alert: Fund Transfer — PKR 10,000 sent to HASEEB CORPORAT HBL from your HBL A/C *6303 on 13-Oct-2026 23:21 via HBL Mobile,Tx ID 1300557247. UAN: …"
  const baf = /BAF\s*A\/C|Bank\s*Alfalah/i.test(t);   // v2.8 (19 Nov, malik: "aisa pop aaye to add kar do"): Alfa app ki notification = Alfalah wala parser (tareekh '19-11-26 at 17:01', account, Tx ID — SMS se jurwan)
  if (!baf && (src === 'notif' || /^\s*Transaction Alert/i.test(t))) {
    out.src = 'notif'; out.amt = amtOf(t);
    out.txn = (t.match(/\bT(?:x|XN|rx)\s*(?:ID|No\.?|#)\s*[:\-]?\s*([A-Z0-9]{4,})/i) || t.match(/Transaction\s*(?:ID|No\.?|#)\s*[:\-]?\s*([A-Z0-9]{4,})/i) || [])[1] || '';
    out.acct = (t.match(/A\/C\s*(?:No\.?\s*)?\*?\s*([0-9*]{4,})/i) || [])[1] || '';
    const vv = t.match(/via\s+(.+?)(?=\s*[,.]\s*(?:T(?:x|XN|rx)\b|UAN|Transaction)|\s+(?:on|from|to)\b|$)/i); out.via = vv ? vv[1].trim().slice(0, 40) : '';
    if (/bill\s*payment/i.test(t)) {
      const co = (t.match(/(?:paid\s+(?:to|for)|payment\s+(?:to|of|for))\s+(.+?)(?=\s+(?:bill|from|on|via|against|for\s+consumer|consumer)\b|[,.]|$)/i) || [])[1] || '';
      out.consumer = (t.match(/Consumer\s*(?:ID|No\.?|Number|#)?\s*[:\-]?\s*([A-Z0-9-]{4,})/i) || [])[1] || '';
      out.name = (co.trim() || 'Utility') + ' bill'; out.kind = 'bill'; out.dir = 'out'; out.via = 'Bill Payment';
    } else if (/\b(?:sent|transferred|paid)\s+to\b|\bdebited\b/i.test(t)) {
      out.dir = 'out';
      const m = t.match(/(?:sent|transferred|paid)\s+to\s+(.+?)(?=\s+(?:from\s+your|from\s+A\/C|on|via)\b|[,.]\s|$)/i);
      if (m) { const s = splitName(m[1]); out.name = s.name; out.bank = s.bank; }
      if (/ATM|withdraw/i.test(t)) { out.kind = 'cash'; out.name = out.name || 'ATM se nikala'; }
    } else if (/\breceived\b|\bcredited\b|\bdeposit/i.test(t)) {
      out.dir = 'in';
      if (/cash\s*deposit/i.test(t)) { out.kind = 'cash'; out.via = 'Cash Deposit'; out.name = 'Cash jama (branch)'; }
      else { const m = t.match(/(?:received\s+from|credited\s+(?:by|from)|from)\s+(.+?)(?=\s+(?:in|into|to)\s+your\b|\s+(?:on|via)\b|[,.]\s|$)/i); if (m) { const s = splitName(m[1]); out.name = s.name; out.bank = s.bank; } }
    }
    out.ok = out.amt > 0 && !!out.dir && (out.kind !== 'party' || !!out.name);
    return out;
  }
  // ---- v2.99.76 ✉️ BANK ALFALAH EMAIL — do qism, dono mein wahi Ref (FT…) = ek len-den (app jorti hai: naam ek se, account / charges doosri se) ----
  //  ibanking@ (hp6235):  "Dear SAMI ULLAH PKR 1,000.00 sent to NOOR TRADERS -RAAST ID **03**-***2515 on 14-Oct-2026 00:21 Ref FT2628701MRXNP2Y via RAAST"
  //  email.notification@ (googel6235): "Transaction Successful Wednesday, September 30, 2026 | 8:42 AM Ref# FT2627309F8SXZ54 | Account Title SAMI ULLAH |
  //     Account/IBAN *****5826 | … Transaction Type Debit | Tax/Charges PKR 268/- | … Amount | PKR 2,500.00/-"   (naam NAHI hota)
  {
    const tt = t.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim(), n2 = s => Math.round(Number(String(s || '0').replace(/,/g, '')) * 100);
    let m = tt.match(/Dear\s+(.+?)\s+PKR\.?\s*([\d,]+(?:\.\d+)?)\s+(sent|transferred|paid|received)\s+(to|from)\s+(.+?)\s+on\s+(\d{1,2}-[A-Za-z]{3}-\d{4})(?:\s+(\d{1,2}):(\d{2}))?/i);
    if (m && (/^\s*ALFA/i.test(subj) || /\bRef\s*#?\s*[:\-]?\s*FT[A-Z0-9]{6,}/i.test(tt))) {
      const inn = /received/i.test(m[3]), raw = m[5].replace(/\s*-\s*(?:RAAST\s*ID|A\/C|IBAN|Account)\b.*$/i, '').trim(), s = splitName(raw);
      Object.assign(out, whenOf(m[6] + (m[7] ? ' ' + m[7] + ':' + m[8] : '')));
      Object.assign(out, { bankAc: 'alfalah', src: 'email', dir: inn ? 'in' : 'out', amt: n2(m[2]), name: s.name, bank: s.bank, holder: m[1].trim().slice(0, 60), acct: '',
        txn: (tt.match(/\bRef\s*#?\s*[:\-]?\s*([A-Z0-9]{6,})/i) || [])[1] || '', via: ((tt.match(/\bvia\s+([A-Za-z]+)/i) || [])[1] || (/RAAST/i.test(m[5]) ? 'Raast' : '')).replace(/^RAAST$/i, 'Raast') });
      out.ok = out.amt > 0 && !!out.name; return out;
    }
    if (/Transaction\s+Successful/i.test(tt) && /Account\s*\/\s*IBAN/i.test(tt) && (/Alfalah/i.test(subj) || /8287|021111225111|Orbits/i.test(tt))) {
      const MN = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
      const dm = tt.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s*(\d{4})(?:\s*(\d{1,2}):(\d{2})\s*(AM|PM)?)?/i);
      if (dm) { let h = Number(dm[4] || 0); if (dm[6]) { if (/PM/i.test(dm[6]) && h < 12) h += 12; if (/AM/i.test(dm[6]) && h === 12) h = 0; }
        out.day = `${dm[3]}-${p2(MN[dm[1].toLowerCase()])}-${p2(dm[2])}`; out.time = dm[4] ? `${p2(h)}:${dm[5]}` : ''; }
      const typ = ((tt.match(/Transaction\s+Type\s+(.+?)\s+(?:Tax\s*\/\s*Charges|Orbits|Available|Amount)\b/i) || [])[1] || '').trim();
      Object.assign(out, { bankAc: 'alfalah', src: 'email', dir: /credit|received|deposit/i.test(typ) ? 'in' : 'out', name: '', noName: true, via: typ.slice(0, 30),
        txn: (tt.match(/\bRef\s*#?\s*[:\-]?\s*([A-Z0-9]{6,})/i) || [])[1] || '', acct: ((tt.match(/Account\s*\/\s*IBAN\s*[*\s]*([0-9][0-9\-]{2,})/i) || [])[1] || '').replace(/\D/g, '').slice(-4),
        holder: ((tt.match(/Account\s+Title\s+(.+?)\s+Account\s*\/\s*IBAN/i) || [])[1] || '').trim().slice(0, 60),
        fee: n2((tt.match(/Tax\s*\/\s*Charges\s*(?:PKR|Rs\.?)\s*([\d,]+(?:\.\d+)?)/i) || [])[1]), amt: n2((tt.match(/\bAmount\s*(?:PKR|Rs\.?)\s*([\d,]+(?:\.\d+)?)/i) || [])[1]) });
      out.ok = out.amt > 0; return out;
    }
  }
  // ---- v2.99.75 🏦 BANK ALFALAH (SMS 8287) — paise aaye (BAF A/C *0294 / *5826) · 💳 card istemal (Avl Limit) · fee kati · 📄 statement ----
  //  "PKR 1000 received from Noor Traders HABBPKKARTG in your BAF A/C *0294 via your Raast ID on 14-10-26 at 00:20 Tx ID FT262870YT65C2VK"
  //  "Your Bank Alfalah card (54917) used for PKR 6,000.00 on 13/10/2026 at 11:19 at JINN-BEGA P/S KHARIAN PK. Avl Limit: 4,429.70"
  //  "SMS Alerts Monthly Fee PKR 250.00 & Tax 40.00 Debited from A/C: 5797-5***5826 on 12-Oct-2026"
  //  "Your Bank Alfalah Card Stmt.Summary. Amt Due: 1,453,960.50 Min Pmt: 21,285.00 Due Date: 26/10/2026."
  if (src !== 'email' && (src !== 'notif' || baf) && /BAF\s*A\/C|Bank\s*Alfalah|021111225111|Stmt\.?\s*Summary|Avl\s*Limit/i.test(t)) {
    out.bankAc = 'alfalah';
    const n2 = s => Math.round(Number(String(s || '0').replace(/,/g, '')) * 100);
    let m = t.match(/Stmt\.?\s*Summary\.?\s*Amt\s*Due:?\s*([\d,]+(?:\.\d+)?)\s*Min\s*Pmt:?\s*([\d,]+(?:\.\d+)?)\s*Due\s*Date:?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    if (m) { Object.assign(out, { kind: 'stmt', dir: 'out', amt: n2(m[1]), minPmt: n2(m[2]), due: `${m[5]}-${p2(m[4])}-${p2(m[3])}`, dueDay: Number(m[3]), name: 'Card statement', day: '', time: '', ok: n2(m[1]) > 0 }); return out; }
    m = t.match(/card\s*\((\d{3,6})\)\s*used\s+for\s+PKR\s*([\d,]+(?:\.\d+)?)\s+on\s+(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+at\s+(\d{1,2}):(\d{2}))?\s+at\s+(.+?)\.\s*Avl\s*Limit:?\s*([\d,]+(?:\.\d+)?)/i);
    if (m) {
      const merch = m[8].replace(/\s+/g, ' ').replace(/(\s+[A-Z]{2}){1,2}$/, '').trim();
      Object.assign(out, { kind: 'card', dir: 'out', card: m[1].slice(-4), amt: n2(m[2]), day: `${m[5]}-${p2(m[4])}-${p2(m[3])}`, time: m[6] ? `${p2(m[6])}:${m[7]}` : '', name: merch, merchant: merch, avl: n2(m[9]), via: 'Card', ok: n2(m[2]) > 0 });
      return out;
    }
    m = t.match(/(.{0,40}?)(?:Fee|Charges?)\s+PKR\s*([\d,]+(?:\.\d+)?)(?:\s*&\s*Tax\s*([\d,]+(?:\.\d+)?))?\s*Debited\s+from\s+A\/C:?\s*([0-9*\-]{4,})(?:\s+on\s+(\d{1,2}-[A-Za-z]{3}-\d{4}))?/i);
    if (m) {
      const what = (m[1] || '').replace(/^\s*Dear Customer,?\s*/i, '').trim();
      Object.assign(out, { kind: 'fee', dir: 'out', amt: n2(m[2]) + n2(m[3]), acct: m[4].replace(/\D/g, '').slice(-4), name: 'Bank fee' + (what ? ': ' + what.slice(0, 30) : ''), merchant: 'BANK FEE', via: 'Bank charges', ok: n2(m[2]) > 0 });
      if (m[5]) Object.assign(out, whenOf(m[5]));
      return out;
    }
    const tx = (t.match(/Tx\s*ID\s*[:\-]?\s*([A-Z0-9]{4,})/i) || [])[1] || '';
    const dd = t.match(/on\s+(\d{1,2})-(\d{1,2})-(\d{2,4})(?:\s+at\s+(\d{1,2}):(\d{2}))?/i);
    if (dd) { const y = dd[3].length === 2 ? '20' + dd[3] : dd[3]; out.day = `${y}-${p2(dd[2])}-${p2(dd[1])}`; out.time = dd[4] ? `${p2(dd[4])}:${dd[5]}` : ''; }
    else {   // v2.608.0: "on 28-Dec-26 21:19:18 via FT" (PC v2.6 se pata tha, app ko nahi — entry par "aaj" ki tareekh lag jati)
      const dm = t.match(/on\s+(\d{1,2})-([A-Za-z]{3})-(\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?)?/i);
      if (dm && MON[dm[2].toLowerCase()]) { const y = dm[3].length === 2 ? '20' + dm[3] : dm[3]; out.day = `${y}-${p2(MON[dm[2].toLowerCase()])}-${p2(dm[1])}`; out.time = dm[4] ? `${p2(dm[4])}:${dm[5]}` : ''; }
    }
    if (!out.day && src !== 'notif') out.day = ftDay(tx);
    out.txn = tx; out.amt = amtOf(t);
    out.acct = (t.match(/A\/C:?\s*\*?\s*([0-9*\-]{3,})/i) || [])[1] || ''; out.acct = out.acct.replace(/\D/g, '').slice(-4);
    const vv = t.match(/via\s+(?:your\s+)?(Raast(?:\s+ID)?|IBFT|[A-Za-z][A-Za-z ]{1,20}?)(?=\s+on\b|$)/i); if (vv) out.via = vv[1].replace(/\s+ID$/i, '');
    m = t.match(/received\s+from\s+(.+?)\s+in\s+your\s+BAF/i);
    if (m) { const s = splitName(m[1]); Object.assign(out, { dir: 'in', name: s.name, bank: s.bank, ok: out.amt > 0 }); return out; }
    m = t.match(/(?:sent|transferred|paid)\s+to\s+(.+?)\s+(?:from\s+your\s+BAF|from\s+A\/C)/i);
    if (m) { const s = splitName(m[1]); Object.assign(out, { dir: 'out', name: s.name, bank: s.bank, ok: out.amt > 0 }); return out; }
    if (/credited/i.test(t)) { Object.assign(out, { dir: 'in', name: (t.match(/from\s+(.+?)(?:\s+(?:on|via)\b|[.,]|$)/i) || [])[1] || 'Alfalah mein aaye', ok: out.amt > 0 }); return out; }
    if (/debited/i.test(t)) { Object.assign(out, { dir: 'out', name: 'Alfalah se gaye', ok: out.amt > 0 }); return out; }
    return out;
  }
  // ---- v2.99.59 email: 🧾 BILL PAYMENT (HBL Mobile | Bill Payment) — Company GEPCO · Consumer ID · From Account No. /IBAN · Date-Time ----
  if (src === 'email' && !/Receiver Account Title/i.test(t) && (/Bill\s*Payment/i.test(subj) || (/\bCompany\b/i.test(t) && /Consumer\s*(?:ID|No|Number)/i.test(t)))) {
    out.amt = amtOf(lineVal(t, 'Amount') || t);
    const co = lineVal(t, 'Company').replace(/\s+(Consumer|From|Date|Transaction).*/i, '').trim();
    out.consumer = (lineVal(t, 'Consumer\\s*(?:ID|No\\.?|Number)').match(/[A-Z0-9-]{4,}/i) || [''])[0];
    out.name = (co || 'Utility') + ' bill'; out.bank = ''; out.via = 'Bill Payment'; out.kind = 'bill'; out.dir = 'out';
    const dt = lineVal(t, 'Date[-\\s]*(?:and\\s*)?Time'); if (dt) Object.assign(out, whenOf(dt));
    out.txn = (t.match(/Transaction\s*ID\.?\s*[:\-]?\s*([A-Z0-9]{4,})/i) || [])[1] || out.txn;
    out.ok = out.amt > 0;
    return out;
  }
  // ---- email: paise GAYE (Transfer to Other Bank / funds transfer) ----
  if (src === 'email' || /Receiver Account Title|funds transfer was successful/i.test(t)) {
    out.amt = amtOf(lineVal(t, 'Amount') || t);
    const recv = lineVal(t, 'Receiver Account Title') || lineVal(t, 'Beneficiary (?:Name|Title)') || lineVal(t, 'To Account Title');
    out.name = recv.replace(/\s+(Receiver|From|Date|Channel|Transaction).*/i, '').trim();
    out.bank = lineVal(t, 'Receiver Bank Name').replace(/\s+(From|Date|Channel|Transaction).*/i, '').trim();
    const ch = lineVal(t, 'Channel'); if (ch) out.via = ch.replace(/^via\s+/i, '').replace(/\s+(Transaction|Date).*/i, '').trim();
    const dt = lineVal(t, 'Date and Time'); if (dt) Object.assign(out, whenOf(dt));
    const tx = lineVal(t, 'Transaction ID'); if (tx) out.txn = (tx.match(/[A-Z0-9]{4,}/i) || [''])[0];
    out.dir = /credited|received/i.test(subj) && !/transfer/i.test(subj) ? 'in' : 'out';
    out.ok = out.amt > 0 && !!out.name;
    return out;
  }
  out.amt = amtOf(t);
  // ---- SMS: paise AAYE ----
  let m = t.match(/received\s+from\s+(.+?)\s+in\s+your\s+HBL/i);
  if (m) { const s = splitName(m[1]); out.dir = 'in'; out.name = s.name; out.bank = s.bank; out.ok = out.amt > 0; return out; }
  if (/credited/i.test(t)) {
    out.dir = 'in';
    if (/cash\s*deposit/i.test(t)) { out.kind = 'cash'; out.via = 'Cash Deposit'; out.name = 'Cash jama (branch)'; }
    else { m = t.match(/from\s+(.+?)(?:\s+(?:on|via|in|TXN)\b|[.,]|$)/i); if (m) { const s = splitName(m[1]); out.name = s.name; out.bank = s.bank; } }
    out.ok = out.amt > 0; return out;
  }
  // ---- SMS: paise GAYE (agar HBL kabhi SMS bheje) ----
  if (/debited|sent\s+to|transferred\s+to|paid\s+to|withdraw/i.test(t)) {
    out.dir = 'out';
    m = t.match(/(?:to|sent to|transferred to|paid to)\s+(.+?)(?:\s+(?:on|via|from|TXN|A\/C)\b|[.,]|$)/i); if (m) { const s = splitName(m[1]); out.name = s.name; out.bank = s.bank; }
    if (/ATM|withdraw/i.test(t)) { out.kind = 'cash'; out.name = out.name || 'ATM se nikala'; }
    out.ok = out.amt > 0; return out;
  }
  return out;
}
// ek hi len-den do dafa na lage: TXN ID, warna raqam + din + waqt + naam
export const bankKeyOf = r => r.txn ? 'T' + r.txn.toUpperCase() : `A${r.dir}${r.amt}${r.day}${r.time}${String(r.name || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12)}`;
// v2.564.0: do naam SAAF alag hain? Shak ho = false (purana jurwan qaida). Notification naam kaat deta hai ("HASEEB CORPORAT"),
// is liye chhote naam ka har lafz lambe naam ke kisi lafz ka shuru ho to ek hi banda. Aam lafz (Muhammad / Traders) nahi gine jate.
const NM_SKIP = new Set(['MUHAMMAD', 'MOHAMMAD', 'MUHAMAD', 'MOHAMMED', 'MUHAMMED', 'MOHD', 'MIAN', 'HAJI', 'MALIK', 'SHEIKH', 'SYED', 'TRADERS', 'TRADER', 'TRADING', 'STORE', 'STORES', 'SONS', 'AND', 'BROTHERS', 'ENTERPRISES', 'ENTERPRISE', 'CORPORATION', 'COMPANY', 'PVT', 'LTD', 'LIMITED', 'GENERAL', 'KARYANA', 'BANK']);
export const bankNameKey = r => {
  if (!r || r.noName || (r.kind && r.kind !== 'party')) return '';
  const s = String(r.name || '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
  return /^ALFALAH (MEIN AAYE|SE GAYE)$/.test(s) ? '' : s.slice(0, 40).trim();
};
export function bankNameDiff(a, b) {
  if (!a || !b) return false;
  const ca = a.replace(/ /g, ''), cb = b.replace(/ /g, '');
  if (ca.includes(cb) || cb.includes(ca)) return false;
  const tk = s => s.split(' ').filter(w => w.length >= 3 && !NM_SKIP.has(w));
  let ta = tk(a), tb = tk(b);
  if (!ta.length || !tb.length) return false;
  if (ta.length > tb.length) [ta, tb] = [tb, ta];
  return !ta.every(w => tb.some(v => v.startsWith(w) || w.startsWith(v)));
}
// naam -> khata: pehle yaad (alias), phir naam milao
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9؀-ۿ ]/g, ' ').replace(/\s+/g, ' ').trim();
export function guessParty(name, parties, alias = {}) {
  const k = norm(name); if (!k) return null;
  if (alias[k]) { const p = parties.find(x => x.id === alias[k]); if (p) return { p, why: 'yaad' }; }
  const words = k.split(' ').filter(w => w.length > 2);
  let best = null, bs = 0;
  for (const p of parties) {
    const n = norm(p.name); if (!n) continue;
    let s = 0; if (n === k) s = 100; else { for (const w of words) if (n.split(' ').includes(w)) s += 30; else if (n.includes(w)) s += 15; if (words.length && words.every(w => n.includes(w))) s += 25; }
    // v2.99.58: naam ki spelling thori alag (SAMIH ULLAH ~ Sami Ullah, YOUNAS ~ Younis) — jode hue harf ka farq
    const a = k.replace(/ /g, ''), b = n.replace(/ /g, '');
    if (a.length >= 6 && b.length >= 6) {
      if (b.startsWith(a) || a.startsWith(b)) s = Math.max(s, 70);
      else if (lev(a, b) <= 2) s = Math.max(s, 60);
      else if (b.length > a.length && lev(a, b.slice(0, a.length)) <= 1) s = Math.max(s, 55);
    }
    if (s > bs) { bs = s; best = p; }
  }
  return bs >= 45 ? { p: best, why: bs >= 100 ? 'pura naam' : 'naam milta' } : null;
}
export const aliasKey = norm;
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
