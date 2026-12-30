/* 🛡 JAAL — NAQLI Firestore (sirf test ke liye; asal app ise kabhi load nahi karti).
   tools/jaal/run.cjs browser ko gstatic wali firebase-firestore.js ki jagah YEH file deta hai — is liye asal cloud.js + asal app
   bina internet, bina asal data ke chalti hai. Data sirf yaad (memory) mein: window.__JAAL_SEED se bharta hai, band = sab gaya.
   Rules ki jaanch NAHI hoti (malik / mulazim dono sab parh / likh sakte hain) — permission wali ghalti yeh jaal nahi pakarta. */
const G=globalThis.__JAAL=globalThis.__JAAL||{};
const DB=G.db=G.db||new Map();            // 'businesses/x/col/id' -> data
const LS=G.ls=G.ls||new Set();            // chalte listeners
G.writes=G.writes||[];                    // test dekh sake app ne kya likha: [op, path]

export class FieldPath{constructor(...s){this.s=s.map(String)}}
export class Bytes{constructor(u){this.u=u instanceof Uint8Array?u:new Uint8Array(u||0)}
 static fromUint8Array(u){return new Bytes(u)}
 static fromBase64String(b){const t=atob(String(b||''));const u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new Bytes(u)}
 toUint8Array(){return this.u}
 toBase64(){let s='';for(let i=0;i<this.u.length;i++)s+=String.fromCharCode(this.u[i]);return btoa(s)}
 isEqual(o){return !!o&&o.u&&o.u.length===this.u.length&&this.u.every((x,i)=>x===o.u[i])}}
export class Timestamp{constructor(ms){this.ms=Number(ms)||0;this.seconds=Math.floor(this.ms/1000);this.nanoseconds=(this.ms%1000)*1e6}
 static now(){return new Timestamp(Date.now())}
 static fromMillis(ms){return new Timestamp(ms)}
 toMillis(){return this.ms}
 toDate(){return new Date(this.ms)}}
const S_TS={__s:'ts'},S_DEL={__s:'del'};
export const serverTimestamp=()=>S_TS,deleteField=()=>S_DEL;

const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)&&!(v instanceof Bytes)&&!(v instanceof Timestamp)&&!(v instanceof Date)&&!(v instanceof FieldPath);
const clone=v=>Array.isArray(v)?v.map(clone):plain(v)?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clone(x)])):v;
/* likhte waqt: serverTimestamp -> waqt, deleteField -> (merge mein) khana hatao, undefined -> chhoro */
const tidy=v=>{if(v===S_TS)return new Timestamp(Date.now());if(v instanceof Date)return new Timestamp(v.getTime());if(Array.isArray(v))return v.map(tidy);if(plain(v)){const o={};for(const [k,x] of Object.entries(v)){if(x===S_DEL||x===undefined)continue;o[k]=tidy(x)}return o}return v};
const merge=(cur,add)=>{const o=plain(cur)?cur:{};for(const [k,x] of Object.entries(add)){if(x===S_DEL){delete o[k];continue}if(x===undefined)continue;if(plain(x)&&x!==S_TS)o[k]=merge(plain(o[k])?o[k]:{},x);else o[k]=tidy(x)}return o};
const setPath=(o,segs,x)=>{let c=o;for(let i=0;i<segs.length-1;i++){if(!plain(c[segs[i]]))c[segs[i]]={};c=c[segs[i]]}const k=segs[segs.length-1];if(x===S_DEL)delete c[k];else c[k]=tidy(x)};
const getF=(d,f)=>{if(d==null)return undefined;const segs=f instanceof FieldPath?f.s:String(f).split('.');let c=d;for(const s of segs){if(c==null||typeof c!=='object')return undefined;c=c[s]}return c};
const seedVal=v=>Array.isArray(v)?v.map(seedVal):v&&typeof v==='object'?('__ts' in v?new Timestamp(v.__ts):'__bytes' in v?Bytes.fromBase64String(v.__bytes):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,seedVal(x)]))):v;
if(!G.seeded){G.seeded=true;const S=globalThis.__JAAL_SEED||{};for(const [p,d] of Object.entries(S))DB.set(p,seedVal(d))}

const join=a=>a.filter(x=>x!=null&&x!=='').map(String).join('/').replace(/\/+/g,'/');
const colRef=path=>({type:'collection',path,id:path.split('/').pop(),get parent(){const p=path.split('/').slice(0,-1).join('/');return p?docRef(p):null}});
const docRef=path=>({type:'document',path,id:path.split('/').pop(),get parent(){return colRef(path.split('/').slice(0,-1).join('/'))}});
let auto=0;
export function collection(a,...s){return colRef(join([a&&a.path||'',...s]))}
export function doc(a,...s){const base=a&&a.path||'';if(!s.length&&a&&a.type==='collection')return docRef(base+'/jaal'+(++auto)+Math.random().toString(36).slice(2,12));return docRef(join([base,...s]))}
export const where=(f,op,v)=>({k:'w',f,op,v}),orderBy=(f,d)=>({k:'o',f,d:d==='desc'?'desc':'asc'}),limit=n=>({k:'l',n:Number(n)||0});
export function query(base,...cs){return {type:'query',path:base.path,cs:[...(base.cs||[]),...cs.filter(Boolean)]}}

const val=v=>v instanceof Timestamp?v.ms:v;
const cmp=(a,b)=>{a=val(a);b=val(b);return a<b?-1:a>b?1:0};
const eq=(a,b)=>val(a)===val(b)||(a!=null&&b!=null&&typeof a==='object'&&JSON.stringify(a)===JSON.stringify(b));
const test=(d,id,c)=>{const x=c.f==='__name__'?id:getF(d,c.f);switch(c.op){
 case '==':return x!==undefined&&eq(x,c.v);case '!=':return x!==undefined&&x!==null&&!eq(x,c.v);
 case '<':return x!==undefined&&x!==null&&typeof val(x)===typeof val(c.v)&&cmp(x,c.v)<0;case '<=':return x!==undefined&&x!==null&&typeof val(x)===typeof val(c.v)&&cmp(x,c.v)<=0;
 case '>':return x!==undefined&&x!==null&&typeof val(x)===typeof val(c.v)&&cmp(x,c.v)>0;case '>=':return x!==undefined&&x!==null&&typeof val(x)===typeof val(c.v)&&cmp(x,c.v)>=0;
 case 'in':return Array.isArray(c.v)&&c.v.some(y=>eq(x,y));case 'not-in':return x!==undefined&&x!==null&&Array.isArray(c.v)&&!c.v.some(y=>eq(x,y));
 case 'array-contains':return Array.isArray(x)&&x.some(y=>eq(y,c.v));case 'array-contains-any':return Array.isArray(x)&&Array.isArray(c.v)&&x.some(y=>c.v.some(z=>eq(y,z)));
 default:return true}};
function run(q){const pre=q.path+'/';let rows=[];for(const [p,d] of DB){if(!p.startsWith(pre))continue;const id=p.slice(pre.length);if(id.includes('/'))continue;rows.push([p,id,d])}
 const cs=q.cs||[];for(const c of cs)if(c.k==='w')rows=rows.filter(r=>test(r[2],r[1],c));
 const os=cs.filter(c=>c.k==='o');
 if(os.length){for(const o of os)if(o.f!=='__name__')rows=rows.filter(r=>getF(r[2],o.f)!==undefined);rows.sort((a,b)=>{for(const o of os){const x=o.f==='__name__'?cmp(a[1],b[1]):cmp(getF(a[2],o.f),getF(b[2],o.f));if(x)return o.d==='desc'?-x:x}return cmp(a[1],b[1])})}
 else rows.sort((a,b)=>cmp(a[1],b[1]));
 const l=cs.filter(c=>c.k==='l').pop();if(l&&l.n>0)rows=rows.slice(0,l.n);return rows}

const META=Object.freeze({fromCache:false,hasPendingWrites:false});
const sig=d=>JSON.stringify(d,(k,v)=>v instanceof Bytes?'b:'+v.u.length:v instanceof Timestamp?'t:'+v.ms:v);
function dsnap(path){const has=DB.has(path),d=has?DB.get(path):undefined;return {id:path.split('/').pop(),ref:docRef(path),metadata:META,exists:()=>has,data:()=>has?clone(d):undefined,get:f=>clone(getF(d,f))}}
function qsnap(q,prev){const rows=run(q),docs=rows.map(r=>dsnap(r[0]));const now=new Map(rows.map(r=>[r[1],sig(r[2])]));const ch=[];
 docs.forEach((d,i)=>{const o=prev&&prev.get(d.id);if(o===undefined)ch.push({type:'added',doc:d,oldIndex:-1,newIndex:i});else if(o!==now.get(d.id))ch.push({type:'modified',doc:d,oldIndex:i,newIndex:i})});
 if(prev)for(const [id] of prev)if(!now.has(id))ch.push({type:'removed',doc:{id,ref:docRef(q.path+'/'+id),metadata:META,exists:()=>false,data:()=>undefined,get:()=>undefined},oldIndex:0,newIndex:-1});
 return {snap:{docs,size:docs.length,empty:!docs.length,metadata:META,query:q,forEach:fn=>docs.forEach(fn),docChanges:()=>ch},now,changed:ch.length>0}}

/* sunne wale: doc ya query. Pehli khabar thori der baad (asal Firestore ki tarah async), phir har likhai par. */
export function onSnapshot(target,a,b,c){let next,fail;if(typeof a==='function'){next=a;fail=b}else if(a&&typeof a.next==='function'){next=a.next.bind(a);fail=a.error&&a.error.bind(a)}else if(typeof b==='function'){next=b;fail=c}else if(b&&typeof b.next==='function'){next=b.next.bind(b);fail=b.error&&b.error.bind(b)}
 const L={path:target.path,isDoc:target.type==='document',target,prev:null,first:true,dead:false,last:undefined};
 L.fire=()=>{if(L.dead||!next)return;try{if(L.isDoc){const s=DB.has(L.path)?sig(DB.get(L.path)):null;if(!L.first&&s===L.last)return;L.first=false;L.last=s;next(dsnap(L.path))}else{const r=qsnap(L.target,L.prev);if(!L.first&&!r.changed)return;L.first=false;L.prev=r.now;next(r.snap)}}catch(e){setTimeout(()=>{throw e},0)}};
 LS.add(L);setTimeout(L.fire,G.delay==null?4:G.delay);return ()=>{L.dead=true;LS.delete(L)}}
let pend=new Set(),timer=null;
const touch=path=>{pend.add(path);if(timer)return;timer=setTimeout(()=>{timer=null;const ps=[...pend];pend=new Set();for(const L of [...LS]){if(L.first)continue;if(ps.some(p=>L.isDoc?p===L.path:(p.startsWith(L.path+'/')&&!p.slice(L.path.length+1).includes('/'))))L.fire()}},0)};

const doSet=(ref,data,opt)=>{G.writes.push(['set',ref.path]);if(opt&&(opt.merge||opt.mergeFields))DB.set(ref.path,merge(DB.has(ref.path)?clone(DB.get(ref.path)):{},data||{}));else DB.set(ref.path,tidy(data||{}));touch(ref.path)};
const doUpd=(ref,args)=>{G.writes.push(['update',ref.path]);if(!DB.has(ref.path))throw Object.assign(new Error('No document to update: '+ref.path),{code:'not-found'});const d=clone(DB.get(ref.path));
 if(typeof args[0]==='string'||args[0] instanceof FieldPath){for(let i=0;i+1<args.length;i+=2){const f=args[i];setPath(d,f instanceof FieldPath?f.s:String(f).split('.'),args[i+1])}}
 else for(const [k,x] of Object.entries(args[0]||{}))setPath(d,k.split('.'),x);DB.set(ref.path,d);touch(ref.path)};
const doDel=ref=>{G.writes.push(['delete',ref.path]);DB.delete(ref.path);touch(ref.path)};
/* G.net (v2.612.0): 'off' = net band (likhai phone mein, server ka jawab kabhi nahi) · 'mana' = server ne mana kiya (likhai wapas) — sirf G.netOn jis raaste mein ho */
export async function setDoc(ref,data,opt){if(G.net&&String(ref.path).includes(G.netOn||'')){if(G.net==='mana'){await new Promise(r=>setTimeout(r,700));const e=Error('Missing or insufficient permissions.');e.code='permission-denied';throw e}doSet(ref,data,opt);return new Promise(()=>{})}doSet(ref,data,opt)}
export async function updateDoc(ref,...args){doUpd(ref,args)}
export async function deleteDoc(ref){doDel(ref)}
export async function getDoc(ref){const d=window.__slow?window.__slow(ref.path):0;if(d)await new Promise(r=>setTimeout(r,d));return dsnap(ref.path)}
export const getDocFromServer=getDoc,getDocFromCache=getDoc;
export async function getDocs(q){return qsnap(q.type==='query'?q:{type:'query',path:q.path,cs:[]},null).snap}
export const getDocsFromServer=getDocs,getDocsFromCache=getDocs;
export function writeBatch(){const ops=[];const B={set(r,d,o){ops.push(()=>doSet(r,d,o));return B},update(r,...a){ops.push(()=>doUpd(r,a));return B},delete(r){ops.push(()=>doDel(r));return B},async commit(){for(const f of ops)f()}};return B}
export async function runTransaction(db,fn){const ops=[];const T={get:async r=>dsnap(r.path),set(r,d,o){ops.push(()=>doSet(r,d,o));return T},update(r,...a){ops.push(()=>doUpd(r,a));return T},delete(r){ops.push(()=>doDel(r));return T}};const out=await fn(T);for(const f of ops)f();return out}
export const initializeFirestore=()=>({type:'firestore',jaal:true}),getFirestore=()=>({type:'firestore',jaal:true});
export const persistentLocalCache=()=>({}),persistentSingleTabManager=()=>({}),persistentMultipleTabManager=()=>({}),memoryLocalCache=()=>({});
export const disableNetwork=async()=>{},enableNetwork=async()=>{},waitForPendingWrites=async()=>{};
/* test ke liye: bahar se data badalna / dekhna */
G.put=(path,data)=>{DB.set(path,seedVal(data));touch(path)};G.get=path=>clone(DB.get(path));G.listeners=()=>LS.size;
