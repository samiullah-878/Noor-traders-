export const TYPES={purchaseCash:'Cash purchase',sale:'Daily sale',collection:'Wasooli',payment:'Party ko payment',expense:'Akhrajat',credit:'Udhar diya',borrow:'Hum ne dena hai'};
export const money=n=>'Rs '+(Number(n||0)/100).toLocaleString('en-PK',{maximumFractionDigits:2});
export const cents=v=>{const n=Number(v);if(!Number.isFinite(n)||n<0||n>1e11)throw Error('Raqam durust likhein');return Math.round(n*100)};
export const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[۰-۹]/g,x=>String(x.charCodeAt(0)-1776)).replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).trim();
// v2.15: larke ki CREDIT purchase entry POS bill se juri ho (posBill / posBillIds) to khate mein NAHI ginti — sirf POS bill ginta hai (do dafa udhaar na ho)
export const skipsBalance=e=>e?.purchase===true&&e.kind==='borrow'&&!String(e.id).startsWith('pos-')&&((Array.isArray(e.posBillIds)&&e.posBillIds.length>0)||!!e.posBill);
export function balance(p,entries){return (p.opening||0)+entries.filter(e=>e.partyId===p.id&&!skipsBalance(e)).reduce((n,e)=>n+((['credit','payment'].includes(e.kind)||cashPaysBill(e))?e.amount:['borrow','collection'].includes(e.kind)?-e.amount:0),0)}
export function yesterday(date){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
export function daily(date,entries,closings){const prev=closings.find(c=>c.date===yesterday(date)),close=closings.find(c=>c.date===date)||{};const totals={sale:0,collection:0,expense:0,payment:0};entries.filter(e=>e.date===date&&inDaily(e)).forEach(e=>{if(e.kind==='purchaseCash')totals.expense+=e.amount;else if(e.kind in totals)totals[e.kind]+=e.amount});const opening=prev?.change??close.opening??0;return {...totals,opening,change:close.change??0,cash:close.cash??0,closed:close.change!=null&&close.cash!=null,openingKnown:prev?.change!=null||close.opening!=null,difference:totals.sale+totals.collection+opening-totals.expense-totals.payment-(close.change||0)-(close.cash||0)}}

export const inDaily = e => !(['collection','payment','expense'].includes(e.kind) && e.dailyIncluded === false);   // v2.99.58: kharcha bhi (bank se diya)

// 2026-10-02 (v2.48): larke ki CASH purchase jo POS bill se juri ho = us bill ki cash adaygi (payment jaisi). PC pos-khata-sync bhi yahi hadd.
export const CASH_LINK_FROM='2026-09-20';
// 2026-12-25 (v2.571.0, malik: 'cash purchase ka jaise hi voucher bane, wo supplier ke khate mein bhi lag jaye · bill na chadhe to khate mein farq nazar aaye'):
//   is din se HAR cash purchase khate mein FORAN payment (POS mein CPV bhi) — bill se juri ho ya na ho. Is se pehle ki: sirf juri hui (purana hisaab nahi badalta).
//   Yehi hadd PC par bhi: pos-khata-sync · kh-wa · hz-card · raat-report — ek badlo to sab.
export const CASH_ALWAYS_FROM='2026-12-25';
export function cashHasBill(e){return !!e&&((Array.isArray(e.posBillIds)&&e.posBillIds.length>0)||!!e.posBill)}
export function cashPaysBill(e){return e?.kind==='purchaseCash'&&!e.deleted&&(String(e.date||'')>=CASH_ALWAYS_FROM||(String(e.date||'')>=CASH_LINK_FROM&&cashHasBill(e)))}
// cash bill se 2.5% tak KAM (supplier ki chhoot) — khud jorne ki hadd (malik ka OK, 25 Dec 2026)
export const CASH_LESS_MAX=0.025;
export function cashNearBill(cash,bill){const b=Number(bill)||0,d=b-(Number(cash)||0);return b>0&&d>=0&&d<=Math.max(100,Math.round(b*CASH_LESS_MAX))}
