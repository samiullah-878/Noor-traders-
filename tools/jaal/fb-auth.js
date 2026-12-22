/* 🛡 JAAL — NAQLI Firebase Auth (sirf test ke liye). Kaun login hai = window.__JAAL_WHO {role:'owner'|'staff'|'none', uid, email}.
   Asal login (code / QR / device jorna) is jaal mein nahi azmaya jata — sirf 'login ho chuka' wali haalat. */
const G=globalThis.__JAAL=globalThis.__JAAL||{};
const A=G.auth=G.auth||{currentUser:null,subs:new Set(),name:'jaal'};
const mk=w=>w&&w.role&&w.role!=='none'?{uid:String(w.uid||'jaal-user'),email:w.role==='owner'?String(w.email||''):null,isAnonymous:w.role==='staff',displayName:null,providerData:[],metadata:{},
 getIdToken:async()=>'jaal-token',getIdTokenResult:async()=>({claims:{},token:'jaal-token'}),reload:async()=>{},delete:async()=>{}}:null;
const tell=()=>{for(const f of [...A.subs])setTimeout(()=>{if(A.subs.has(f))f(A.currentUser)},0)};
const no=code=>Promise.reject(Object.assign(new Error('JAAL: asal login is test mein nahi hota ('+code+')'),{code}));
A.authStateReady=async()=>{};
export function initializeAuth(app){if(!A.init){A.init=true;A.currentUser=mk(globalThis.__JAAL_WHO)}A.app=app;return A}
export const getAuth=app=>initializeAuth(app);
export const setPersistence=async()=>{};
export const browserLocalPersistence={type:'LOCAL'},browserSessionPersistence={type:'SESSION'},indexedDBLocalPersistence={type:'LOCAL'},inMemoryPersistence={type:'NONE'};
export function onAuthStateChanged(auth,cb){A.subs.add(cb);setTimeout(()=>{if(A.subs.has(cb))cb(A.currentUser)},8);return ()=>A.subs.delete(cb)}
export async function signOut(){A.currentUser=null;tell()}
export async function signInAnonymously(){if(!A.currentUser||!A.currentUser.isAnonymous){A.currentUser=mk({role:'staff',uid:'jaal-anon'});tell()}return {user:A.currentUser}}
export const signInWithEmailAndPassword=()=>no('auth/network-request-failed'),signInWithCustomToken=()=>no('auth/network-request-failed');
export const EmailAuthProvider={credential:()=>({})};
export const reauthenticateWithCredential=()=>no('auth/network-request-failed'),updatePassword=()=>no('auth/network-request-failed');
