// A view overlay only: authoritative snapshots and server validation stay intact.
export function optimisticRecords(){
 /* v2.621.0: fr = nayi entry jo khate (listener) mein abhi nahi aayi: app khulte waqt Firestore pehle poora khata parhta hai, entry us ke peeche dikhti thi. Khate mein aate hi yahan se khud hat jati hai */
 let base=[],changes=new Map(),initialized=false;const fr=new Map();
 /* v2.624.0: tz = khulte hi seedhe raaste se aayi taza cheezein (doosre phone ki entries). Khata server se live aate hi khatam, tab tak bara rev jeetta hai */
 const tz=new Map();
 const rows=()=>{if(!changes.size&&!fr.size&&!tz.size)return base;const m=new Map(base.map(r=>[r.id,r]));for(const [id,r] of tz)if(!((Number(m.get(id)?.rev)||0)>=(Number(r.rev)||0)&&m.has(id)))m.set(id,r);for(const [id,f] of fr)if(!m.has(id))m.set(id,f.row);for(const [id,c] of changes)m.set(id,c.row);return [...m.values()]};
 return {
  rows,seed(next){if(!initialized){base=next;initialized=true}},has:id=>(changes.has(id)&&!changes.get(id).accepted)||(fr.has(id)&&!fr.get(id).ok),pending:()=>[...changes.values()].some(c=>!c.accepted),
  fresh(row){if(!base.some(r=>r.id===row.id))fr.set(row.id,{row,ok:false});return rows()},isFresh:id=>fr.has(id),waiting:()=>[...fr.values()].some(f=>!f.ok),settle(id){const f=fr.get(id);if(f)f.ok=true},dropFresh(id){fr.delete(id);return rows()},
  taza(list){const b=new Map(base.map(r=>[r.id,Number(r.rev)||0]));let n=0;for(const r of list)if(r&&r.id&&(!b.has(r.id)||b.get(r.id)<(Number(r.rev)||0))){tz.set(r.id,r);n++}return n},
  receive(next,live){if(live)tz.clear();initialized=true;base=next;if(fr.size)for(const r of next)fr.delete(r.id);for(const [id,c] of changes){const r=base.find(r=>r.id===id);if(c.accepted&&r&&r.rev>=c.row.rev)changes.delete(id)}return rows()},
  begin(row){const o=changes.get(row.id);if(o&&!o.accepted)throw Error('Is entry ka pehla save abhi Sync ho raha hai. Pending Sync dekhein.');changes.set(row.id,{row,accepted:false,prev:o?.row});return rows()},
  accept(id){const c=changes.get(id);if(c){c.accepted=true;const r=base.find(r=>r.id===id);if(r&&r.rev>=c.row.rev)changes.delete(id)}return rows()},
  reject(id){const p=changes.get(id)?.prev;changes.delete(id);if(p&&!base.some(r=>r.id===id&&r.rev>=p.rev))changes.set(id,{row:p,accepted:true});return rows()}
 };
}
/* v2.621.0: 📦 nayi entry ki phone par apni yaad (localStorage): Save dabate hi rakhi, server ka jawab aate hi khatam. App beech mein band ho jaye to agli dafa wohi entry (wohi id) server se pooch kar dobara jati hai. Bohat bari (tasveer wali) yahan nahi aati: woh Firestore ki apni qatar mein hi rehti hai */
export function saveBox(storage,key,max=300000){
 const get=()=>{try{const o=JSON.parse(storage.getItem(key)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return {}}};
 const set=o=>{try{if(Object.keys(o).length)storage.setItem(key,JSON.stringify(o));else storage.removeItem(key);return true}catch{return false}};
 return {put(row){try{if(JSON.stringify(row).length>max)return false}catch{return false}const o=get();o[row.id]={r:row,at:Date.now()};return set(o)},ok(id){const o=get();if(o[id]){o[id].ok=1;set(o)}},del(id){const o=get();if(!(id in o))return;delete o[id];set(o)},list:()=>Object.values(get()).filter(x=>x&&x.r&&x.r.id)};
}
/* v2.621.0: kya abhi koi likhai server tak nahi pohanchi? ack = id -> updatedAt jis ka server ne khud jawab de diya. Firestore ka apna nishan (hasPendingWrites) poora khata taza hone tak nahi hat-ta, chahe entry save ho chuki ho */
export function stillGoing(snap,ack){
 if(!snap||!snap.pending)return false;const ids=snap.pendingIds||[];if(!ids.length||ids.length>40)return true;
 return ids.some(id=>{const r=snap.rows.find(x=>x.id===id);return !r||ack.get(id)!==r.updatedAt});
}
