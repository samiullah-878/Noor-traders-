/* 🛣 SEEDHA RAASTA (malik: 'do teen entries save karein to bohat time lagta hai' -> 'Kuch es se better saochooo' -> 'Haan, bana do').
   Firestore ki EK hi qatar hai: app khulte waqt us mein poora khata parha jata hai (PC 7.8 s, phone 10 s) aur har likhai us ke peeche rukti hai.
   Yeh usi login se Firestore 'Lite' (seedhi HTTPS, apni alag raah) par likhta hai. SIRF jab khata aa raha ho; baqi waqt sab pehle jaisa.
   Har likhai lein-dein (transaction) hai: entry pehle se ho to haath nahi lagata, is liye dohri nahi banti aur PC ka voucher number nahi mit-ta. AI nahi. */
const LITE='https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore-lite.js';
const waqti=m=>Object.assign(Error(m),{code:'unavailable'});
/* pakka = dobara koshish ka faida nahi: hamari apni ghalti (code nahi) ya server ka inkaar */
export const pakka=e=>!e?.code||/permission-denied|invalid-argument/.test(e.code);
export function seedhaRaasta({app,path,load=()=>import(LITE)}){
 let M=null,db=null,p=null;const d=id=>M.doc(db,path+'/'+id);
 const warm=()=>p||(p=load().then(m=>{db=m.getFirestore(app);M=m},e=>{p=null;console.warn('seedha raasta nahi khula, purana chalega',e);throw waqti('Lite nahi mili')}));
 return {warm,
  async run(fn){await warm();return M.runTransaction(db,tx=>fn(tx,d))},
  /* `at` ke baad badli cheezein, nayi pehle, ziada se ziada 800 */
  async since(at){await warm();const s=await M.getDocs(M.query(M.collection(db,path),M.where('updatedAt','>',at),M.orderBy('updatedAt','desc'),M.limit(800)));return s.docs.map(x=>({...x.data(),id:x.id}))}};
}
/* pehle(seedha, purana): seedha raasta; `ms` mein jawab na aaye ya ghalti ho to purana bhi chal parta hai, jo PEHLE kamyab ho wohi jawab.
   Seedhe raaste ka 'ijazat nahi' aakhri baat nahi (login ka nishan der se bhi pohanch sakta hai): faisla purana raasta karta hai. */
export function pehle(seedha,purana,ms=3000){
 return new Promise((ok,no)=>{let khatam=false,chala=false,ea=null,eb=null,t=0,t2=0;
  const end=(f,v)=>{if(khatam)return;khatam=true;clearTimeout(t);clearTimeout(t2);f(v)};
  const doosra=()=>{if(chala||khatam)return;chala=true;Promise.resolve().then(purana).then(v=>end(ok,v),e=>{eb=e;if(ea||pakka(e))end(no,e);else t2=setTimeout(()=>end(no,e),10000)})};
  t=setTimeout(doosra,ms);
  Promise.resolve().then(seedha).then(v=>end(ok,v),e=>{if(khatam)return;ea=e;if(!e?.code)end(no,e);else if(eb)end(no,eb);else doosra()});
 });
}
