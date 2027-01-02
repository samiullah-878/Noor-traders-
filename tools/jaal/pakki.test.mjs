// node tools/jaal/pakki.test.mjs : do barabar kharche = khate se do dafa kate (v2.618.0)
import assert from 'node:assert/strict';import {findDuplicate,pakkiId} from '../../entry-status.js';import {balance} from '../../model.js';
const p={id:'a',opening:39647000},rows=[],save=e=>{if(!pakkiId(e.id)&&findDuplicate(rows,e))return;rows.push(e)};
for(const kx of ['1','2'])save({type:'entry',id:'kx'+kx+'o',kind:'collection',partyId:'a',amount:200000,date:'2026-12-31'});
assert.equal(balance(p,rows),39247000);
save({type:'entry',id:'x1',kind:'collection',partyId:'a',amount:500,date:'2026-12-31'});save({type:'entry',id:'x2',kind:'collection',partyId:'a',amount:500,date:'2026-12-31'});
assert.equal(rows.length,3,'aam entry ka double tap ab bhi ruke');
for(const q of ['1','2'])save({type:'entry',id:'bksms-'+q+'a',kind:'payment',partyId:'a',amount:700000,date:'2026-12-31'});
assert.equal(rows.length,5,'bank ke do alag SMS, barabar raqam = do entry (v2.623.0)');
console.log('pakki id theek');
