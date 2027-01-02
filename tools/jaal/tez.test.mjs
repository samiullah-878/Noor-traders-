/* v2.621.0: entry foran list mein + Synced ka nishan + phone ki yaad. Chalao: node tools/jaal/tez.test.mjs */
import assert from 'node:assert/strict';
import {optimisticRecords,saveBox,stillGoing} from '../../optimistic.js';
import {pehle,pakka} from '../../seedha.js';
const e=(id,o={})=>({id,type:'entry',rev:1,updatedAt:1,...o});
{const s=optimisticRecords();s.seed([e('a')]);assert.deepEqual(s.fresh(e('n')).map(r=>r.id),['a','n']);assert.equal(s.pending(),false);assert.equal(s.has('n'),true);assert.equal(s.waiting(),true);          // save ja raha hai: edit ruke
 assert.deepEqual(s.receive([e('a')]).map(r=>r.id),['a','n']);s.settle('n');assert.equal(s.has('n'),false);assert.equal(s.waiting(),false);                                                                   // server ka jawab: edit khula
 assert.equal(s.begin(e('n',{rev:2,amount:5})).find(r=>r.id==='n').amount,5);s.accept('n');
 const r=s.receive([e('a'),e('n',{rev:2,amount:5})]);assert.equal(r.filter(x=>x.id==='n').length,1);assert.equal(s.isFresh('n'),false)}                                       // khate mein aayi: ek hi dafa
{const s=optimisticRecords();s.seed([e('a')]);s.fresh(e('n'));assert.deepEqual(s.dropFresh('n').map(r=>r.id),['a'])}                                                              // server ne mana kiya: list se bahar
{const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},b=saveBox(st,'k',200);assert.equal(b.put(e('n')),true);assert.equal(b.put(e('x',{photo:'z'.repeat(300)})),false);assert.deepEqual(b.list().map(x=>x.r.id),['n']);b.ok('n');assert.equal(b.list()[0].ok,1);b.del('n');assert.equal(m.size,0);m.set('k','kharab{');assert.deepEqual(b.list(),[])}
{const rows=[e('a'),e('n',{updatedAt:9})],ack=new Map();assert.equal(stillGoing({pending:false,rows},ack),false);assert.equal(stillGoing({pending:true,pendingIds:['n'],rows},ack),true);ack.set('n',9);assert.equal(stillGoing({pending:true,pendingIds:['n'],rows},ack),false);ack.set('n',8);assert.equal(stillGoing({pending:true,pendingIds:['n'],rows},ack),true);assert.equal(stillGoing({pending:true,pendingIds:[],rows},ack),true)}
/* v2.624.0: edit ke foran baad delete (khata abhi aa raha hai) + mana ho to pichhla edit wapas */
{const s=optimisticRecords();s.receive([e('a')]);s.begin(e('a',{rev:2,amount:2}));assert.equal(s.has('a'),true);assert.throws(()=>s.begin(e('a',{rev:3})));s.accept('a');assert.equal(s.has('a'),false);s.begin(e('a',{rev:3,deleted:true}));assert.equal(s.reject('a')[0].amount,2);s.begin(e('a',{rev:3,deleted:true}));s.accept('a');assert.equal(s.receive([e('a',{rev:2,amount:2})])[0].deleted,true);const r=s.receive([e('a',{rev:3,deleted:true})],true);assert.equal(r.length,1);assert.equal(s.pending(),false)}
/* khulte hi taza cheezein: bara rev jeete, live par khatam, kabhi dohri nahi */
{const s=optimisticRecords();s.receive([e('a',{rev:3}),e('b')]);assert.equal(s.taza([e('a',{rev:2}),e('b',{rev:2,amount:9}),e('n')]),2);assert.deepEqual(s.rows().map(r=>r.id+r.rev),['a3','b2','n1']);assert.equal(s.receive([e('a',{rev:3}),e('b')],false).length,3);const r=s.receive([e('a',{rev:3}),e('b',{rev:2}),e('n')],true);assert.equal(r.length,3);assert.equal(s.rows(),r)}
/* seedha raasta: jo pehle kamyab ho; inkaar ka faisla purana raasta kare; apni ghalti foran */
{const W=ms=>new Promise(r=>setTimeout(r,ms)),er=(c,m='x')=>Object.assign(Error(m),c?{code:c}:{}),no=(c,ms=5)=>async()=>{await W(ms);throw er(c)},ha=(v,ms=5)=>async()=>{await W(ms);return v};let n=0;
 assert.equal(await pehle(ha('s'),async()=>{n++;return 'p'},40),'s');await W(60);assert.equal(n,0);
 assert.equal(await pehle(no('unavailable'),ha('p')),'p');assert.equal(await pehle(()=>new Promise(()=>{}),ha('p'),20),'p');assert.equal(await pehle(ha('s',60),no('unavailable'),20),'s');
 assert.equal(await pehle(no('permission-denied'),ha('p')),'p');await assert.rejects(pehle(no('permission-denied'),no('permission-denied')),{code:'permission-denied'});await assert.rejects(pehle(async()=>{throw er('','rev')},async()=>{n++}),{message:'rev'});assert.equal(n,0);
 assert.equal(pakka(er('permission-denied')),true);assert.equal(pakka(er('')),true);assert.equal(pakka(er('unavailable')),false)}
console.log('tez save theek');
