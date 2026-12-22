/* 🛡 JAAL — NAQLI firebase-app + firebase-messaging (sirf test ke liye). */
export const initializeApp=(options,name)=>({name:name||'[DEFAULT]',options:options||{},jaal:true});
export const getApp=()=>({name:'[DEFAULT]',options:{},jaal:true}),getApps=()=>[];
export const isSupported=async()=>false,getMessaging=()=>({jaal:true}),getToken=async()=>'',onMessage=()=>()=>{},deleteToken=async()=>true;
