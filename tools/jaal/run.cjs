#!/usr/bin/env node
/* 🛡 JAAL — har update se PEHLE ki jaanch (23 Dec 2026).
   Chalana:   node tools/jaal/run.cjs                      (sab kuch: kaghaz ki jaanch + har screen, malik 👑 + mulazim 👦 + PC 🖥)
              node tools/jaal/run.cjs --only stock,daily   (sirf yeh screens — jaldi)
              node tools/jaal/run.cjs --who owner|staff|pc (sirf ek login / naap)
              node tools/jaal/run.cjs --static             (sirf kaghaz ki jaanch, browser nahi)
              node tools/jaal/run.cjs --out /kahin/folder  (tasveerein + report.json + sheet.html wahan; warna tmp/jaal-out)
   QADAM 1 — kaghaz ki jaanch (browser ke baghair):
              (a) har .js ki syntax (node --check)   (b) version: har ?v= / sw.js / APP_VER = version.json, rules ka number = firestore.rules
              (c) pc/manifest.json ka har hash = asal file (warna shop PC update nahi uthata)
   QADAM 2 — asal app, naqli data: asal index.html + asal app.js / cloud.js headless Chrome mein (phone 390x844, PC 1366x768);
              Firebase ki jagah tools/jaal/fb-*.js (yaad wala naqli database), data tools/jaal/seed.cjs (sab farzi). Internet / asal data NAHI.
              Ghari pakki (26 Dec 2026, 3:30 pm) — tasveerein har dafa ek jaisi.
              Har screen: koi JS ghalti nahi (pageerror + console ki TypeError jaisi line) · screen / khirki khuli aur khali nahi ·
              'want' wali cheez nazar aayi · screen side par nahi khiskti · tasveer + bareek likhai ki ginti (11px se chhoti).
   Nateeja:   ✅ / ❌ har line + exit code: 0 = sab theek · 1 = koi ❌ (PUSH MAT KARO) · 2 = jaal khud na chal saka.
   Hadd:      Firestore rules, asal login, PC scripts ka chalna, printer, camera, AI is mein NAHI azmaye jate.
   Barhana:   nayi bari screen / khirki = SCREENS mein ek line · naya data chahiye = seed.cjs · cloud.js Firestore ka naya function le = fb-firestore.js. */
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os'),crypto=require('crypto'),{spawn}=require('child_process'),{pathToFileURL}=require('url');
const R=path.resolve(__dirname,'..','..'),J=__dirname+path.sep;
const A=process.argv.slice(2),arg=k=>{const i=A.indexOf('--'+k);return i<0?'':(A[i+1]&&!A[i+1].startsWith('--')?A[i+1]:'1')};
const OUT=path.resolve(arg('out')||path.join(os.tmpdir(),'jaal-out')),ONLY=arg('only')?arg('only').split(','):null,WHO=arg('who')||'all',PAR=Math.max(1,Math.min(6,Number(arg('par'))||4)),DBG=arg('debug');
const FIXED=Date.UTC(2026,11,26,10,30,0);   // 26 Dec 2026, 3:30 pm Pakistan (25 Dec se cash purchase ka naya qaida — v2.571.0) — app ki ghari yahin se chalti hai
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');

/* ---- screens: k = chhota naam · t = likha naam · nav = ☰ ka button · go = khud kholna · want = yeh nazar aana chahiye (selector ya /lafz/) · who = sirf is login mein · pc = PC ke naap par bhi ---- */
const click=sel=>async p=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('JAAL: button nahi mila '+s);e.click()},sel)};
const call=fn=>async p=>{await p.evaluate(f=>{if(typeof window[f]!=='function')throw Error('JAAL: window.'+f+' nahi mila');window[f]()},fn)};   // Settings: asal tap ⋮ se hota hai (button par seedha click = 'bahar tap' samajh kar khirki band)
const seq=(...sels)=>async p=>{for(let i=0;i<sels.length;i++){if(i)await p.waitForTimeout(1100);await click(sels[i])(p)}};   // ek ke baad ek dabao
const typ=(p,sel,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)throw Error('JAAL: khana nahi mila '+s);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[sel,v]);
const must=async(p,f,m)=>{if(!await p.evaluate(f))throw Error('JAAL: '+m+' — nahi hua')};
const quiet=p=>p.evaluate(()=>{const c=document.getElementById('snCard');try{c&&c.hidePopover()}catch(e){}}).catch(()=>{});   // 'Sona hai?' card tasveer na dhake
const SCREENS=[
 {k:'khata',t:'Khata list',go:async()=>{},want:'.party',pc:1},
 {k:'khata1',t:'Ek khata (entries)',go:click('.party[data-party="p-c1"]'),want:/Ahmed Kiryana/,pc:1},
 {k:'tankh',t:'Larke ka khata → 💰 Tankhwah',go:async p=>{await p.evaluate(()=>window.ntPartyOpen('p-m1'));await p.waitForTimeout(1500);await seq('#summary [data-tkh-open]','[data-tkh-pre="m"]')(p)},want:/har dafa wali raqam — khud kati/,who:'owner'},
 {k:'entry',t:'Khate mein nayi entry',go:seq('.party[data-party="p-c1"]','#actions button:last-of-type'),want:'dialog[open]'},
 {k:'naya',t:'Naya account form',go:click('#actions button'),want:'dialog[open]'},
 {k:'daily',t:'Daily Sale',nav:'dailyNav',want:/Wasooli/,pc:1},
 {k:'purchase',t:'Purchase list',nav:'purchaseNav',want:/Madina Oil Mills/,pc:1},
 {k:'cashold',t:'Purani cash purchase',go:seq('#purchaseNav','#summary [data-cpl-open]'),want:/Qureshi Rice Dealer[\s\S]*2 bill milte hain/,who:'owner',pc:1},
 {k:'cashkh',t:'Supplier khata (cash purchase)',go:click('.party[data-party="p-s5"]'),want:/893,760/,pc:1},
 /* v2.592.0: 📒 Daily ki NAYI screen (daily-naya.js) */
 {k:'dyord',t:'Daily: wasooli → kharcha → bank → purchase → sirf khata',go:async p=>{await click('#dailyNav')(p);await p.waitForTimeout(1500);
   const r=await p.evaluate(()=>{const S=[...document.querySelectorAll('.dnz .dnz-g')].map(g=>{const h=g.querySelector('.dnz-gh');return{k:h.className.match(/s-(\w+)/)[1],t:h.innerText.replace(/\s+/g,' '),r:[...g.querySelectorAll('.dnz-r')].map(x=>x.matches('.dnz-pur')?'P':x.matches('.dnz-hbl,.dnz-alf')?'B':'K').join('')}});return S});
   if(r.map(x=>x.k).join()!=='was,g0,g1,g2,out')throw Error('JAAL: tarteeb ghalat '+r.map(x=>x.k));if(!/^K+$/.test(r[1].r)||!/^B+$/.test(r[2].r)||!/^P+$/.test(r[3].r))throw Error('JAAL: hisse mein ghalat entry '+JSON.stringify(r));if(!/2 entries.*125,000/.test(r[2].t)||!/2 entries.*924,760/.test(r[3].t))throw Error('JAAL: ginti / raqam ghalat '+r.map(x=>x.t).join(' | '));
   const g=await p.evaluate(()=>document.getElementById('dnzGal').innerText);if(!/1,246,910/.test(g))throw Error('JAAL: galla ghalat '+g)},want:/Purchase bill\s*2 entries/,pc:1},
 {k:'dylikh',t:'Daily: "ahmed 5123 bill 12" likh kar save',go:async p=>{await click('#dailyNav')(p);await p.waitForTimeout(1300);await p.fill('#dnzIn','ahmed 5123 bill 12');await p.waitForTimeout(250);
   const c=await p.evaluate(()=>document.querySelector('.dnz-cd').innerText.replace(/\s+/g,' '));if(!/Ahmed Kiryana Store Lene 396,470, baad mein 391,347.*Bill 12.*Save 5,123/.test(c))throw Error('JAAL: card ghalat '+c);
   await p.click('#dnzBar .dnz-sv');await p.waitForTimeout(3000);if(await p.$('#wzDlg[open]'))await p.click('#wzRing');await p.waitForTimeout(1500);
   const n=await p.evaluate(()=>[...window.__JAAL.db].filter(([k,v])=>v&&v.kind==='collection'&&v.amount===512300&&v.partyId==='p-c1'&&v.note==='Bill 12').length);if(n!==1)throw Error('JAAL: wasooli '+n+' dafa bani');if(await p.inputValue('#dnzIn'))throw Error('JAAL: khana saaf nahi hua');
   await p.fill('#dnzIn','chai 700 mehman');await p.waitForTimeout(250);await p.click('#dnzBar .dnz-sv');await p.waitForTimeout(1200);const m=await p.evaluate(()=>[...window.__JAAL.db].filter(([k,v])=>v&&v.kind==='payment'&&v.amount===70000&&v.partyId==='p-k2').length);if(m!==1)throw Error('JAAL: kharcha '+m+' dafa bana')},want:/Wasooli\s*9 entries/,pc:1},
 {k:'dysale',t:'Daily: Sale ka hissa — sirf raqam + note, likh kar save',go:async p=>{await seq('#dailyNav','#summary [data-dnz-f="sale"]')(p);await p.waitForTimeout(900);
   const F='form[data-sheet="sale"]',r=await p.evaluate(F=>{const f=document.querySelector(F);return{acc:!!f.querySelector('select,[name=query],.sheet-suggestions'),ai:!!document.querySelector('[data-ai-tally]'),pic:!!f.querySelector('[data-entry="sale"]')}},F);if(r.acc||r.ai||!r.pic)throw Error('JAAL: sale form ghalat '+JSON.stringify(r));
   await p.fill(F+' [name=amount]','4321');await p.fill(F+' [name=note]','jaal sale');await p.click(F+' button[type=submit]');await p.waitForTimeout(2200);
   const n=await p.evaluate(()=>[...window.__JAAL.db].filter(([k,v])=>v&&v.kind==='sale'&&v.amount===432100&&!v.partyId&&v.note==='jaal sale').length);if(n!==1)throw Error('JAAL: cash sale '+n+' dafa bani');if(await p.inputValue(F+' [name=amount]'))throw Error('JAAL: sale ka khana saaf nahi hua')},want:/Sale\s*\d+ entr/,pc:1},
 /* v2.615.0: 🔍 Search — khula din upar, baqi din neeche (malik; mulazim ko sirf CAP d.sfind par), entry -> Us din ko kholo -> chip se wapas nateejon par */
 {k:'dysrch',t:'Daily: 🔍 Search (khula din + baqi din)',go:async p=>{await seq('#dailyNav','#summary [data-dnz-s]')(p);await p.waitForTimeout(400);await p.fill('#dnzSi','chaudhry');await p.waitForTimeout(500);
   const rd=()=>p.evaluate(()=>({own:window.__JAAL_WHO.role==='owner',s:[...document.querySelectorAll('#dnzS .dnz-fg>section')].map(x=>x.querySelectorAll('.dnz-r').length).join(),h:document.querySelector('#dnzS .dnz-sl')?.innerText.replace(/\s+/g,' ')||'',d:document.querySelector('[data-dnz-date]').value})),a=await rd();
   if(a.s!==(a.own?'1,3':'1')||(!a.own&&/Baqi din/.test(a.h)))throw Error('JAAL: search ghalat '+JSON.stringify(a));if(!a.own)return;
   await click('#dnzS section+section .dnz-r .dnz-l')(p);await p.waitForTimeout(300);await click('#dnzS [data-dnz-ud]')(p);await p.waitForTimeout(700);const b=await p.evaluate(()=>({d:document.querySelector('[data-dnz-date]').value,s:!!document.getElementById('dnzS'),c:document.querySelector('#summary [data-dnz-s]').innerText.trim()}));
   if(b.s||b.d===a.d||!/chaudhry/.test(b.c))throw Error('JAAL: Us din ko kholo '+JSON.stringify(b));await click('#summary [data-dnz-s]')(p);await p.waitForTimeout(500);const c=await rd();if(c.s!==a.s||c.d!==a.d)throw Error('JAAL: wapas nateeje nahi '+JSON.stringify(c))},want:/Chaudhry Traders/,pc:1},
 {k:'dypurani',t:'Daily: ↩ Purani screen',go:async p=>{await seq('#dailyNav','[data-dnz-old]')(p);await p.waitForTimeout(700);
   const r=await p.evaluate(()=>{const read=sel=>[...(document.querySelector(sel)?.children||[])].map(x=>x.matches('.dy-g')?'G'+x.className.match(/g(\d)/)[1]:x.matches('.dy-pur')?'P':x.matches('.dy-hbl,.dy-alf')?'B':'K').join('');return{x:read('[data-col="expense"] .sheet-entries'),k:read('.dy-kdrop .dy-krows'),on:document.documentElement.classList.contains('dnz-on')}});
   if(r.on||!/^G0K+G1B+G2P+$/.test(r.x)||!/^G0K+G1B+$/.test(r.k))throw Error('JAAL: purani screen ghalat '+JSON.stringify(r));const f=await p.evaluate(()=>['collection','expense','sale'].map(k=>{const f=document.querySelector('form[data-sheet="'+k+'"]');return f?(f.querySelector('select[name=account]')?'A':'-')+f.querySelectorAll('.sheet-suggestions [data-choice]').length:'x'}));
   if(!/^A[1-9]/.test(f[0])||!/^A[1-9]/.test(f[1])||f[2]!=='-0')throw Error('JAAL: purane form ghalat '+f);
   await p.fill('form[data-sheet="sale"] [name=amount]','2345');await p.click('form[data-sheet="sale"] button[type=submit]');await p.waitForTimeout(1500);const m=await p.evaluate(()=>[...window.__JAAL.db].filter(([k,v])=>v&&v.kind==='sale'&&v.amount===234500&&!v.partyId).length);if(m!==1)throw Error('JAAL: purani screen ki cash sale '+m+' dafa bani');
   await p.evaluate(()=>{localStorage.removeItem('sam-dy-old')})},want:/Wasooli/},
 {k:'dypur',t:'Daily: purchase entry (tasveer)',go:async p=>{await seq('#dailyNav','[data-dy-e="cp-5"]')(p);await p.waitForTimeout(1200);await p.evaluate(()=>{const r=document.querySelector('[data-dy-e="cp-5"]');r.scrollIntoView({block:'center'});const im=[...r.querySelectorAll('.dy-pic img')];if(im.length!==2||im.some(x=>!x.naturalWidth))throw Error('JAAL: samaan / bill ki tasveer nahi aayi ('+im.length+')')})},want:/📦 Samaan.*🧾 Bill.*POS bill banao/,pc:1},
 {k:'ppai',t:'POS bill: 🤖 items pehle se tayyar',go:async p=>{await seq('#dailyNav','[data-dy-e="cp-5"]')(p);await p.waitForTimeout(1200);await p.evaluate(()=>{const b=document.querySelector('[data-dy-e="cp-5"] [data-pp-from]');if(!/5 items tayyar/.test(b?.textContent||''))throw Error('JAAL: button par "5 items tayyar" nahi: '+(b?.textContent||'button nahi'));b.click()});await p.waitForTimeout(3500)},want:/National Salt 800gm.*Shan Biryani 50gm.*Tuc Biscuit/},
 /* v2.590.0: same item + same rate = ek line · chip se bill ki lines · alag · jama · laal line ka item chuno = usi mein jama; kul raqam har qadam par wahi */
 {k:'ppsame',t:'POS bill: 🔗 same item ek line',go:async p=>{await seq('#dailyNav','[data-dy-e="cp-5"]')(p);await p.waitForTimeout(1200);await click('[data-dy-e="cp-5"] [data-pp-from]')(p);await p.waitForTimeout(3000);
   await p.evaluate(()=>document.querySelector('[data-pp-kgsw]').click());await p.waitForTimeout(700);   /* v2.593.0: default ab 📄 kaghaz — yeh jaanch PURANI screen ki hai (⋮ ↩ Purani screen) */
   const st=()=>p.evaluate(()=>({n:document.querySelectorAll('#list .pp-cr').length,red:document.querySelectorAll('#list .pp-jnr').length,tot:document.getElementById('ppTblTot')?.textContent||'',ctn:[...document.querySelectorAll('#list [data-pp-ctn]')].map(x=>x.value).join(','),chip:document.querySelector('#list .pp-mgc')?.textContent||''}));
   const must=async(w,o)=>{const s=await st();for(const k in o)if(!(o[k] instanceof RegExp?o[k].test(s[k]):s[k]===o[k]))throw Error('JAAL: '+w+' — '+k+' = '+s[k])};
   await must('AI ke baad',{n:3,red:1,ctn:'15,1,8',tot:/29,9(60|59\.99)/,chip:/2 line jama/});
   await click('#list .pp-mgc')(p);await p.waitForTimeout(300);await click('#list [data-pp-mgx]')(p);await p.waitForTimeout(400);await must('Alag karo',{n:4,ctn:'10,1,5,8',tot:/29,9(60|59\.99)/});
   await click('#list [data-pp-mgj]')(p);await p.waitForTimeout(400);await must('Jama',{n:3,ctn:'15,1,8',tot:/29,9(60|59\.99)/});
   await click('#list [data-pp-jn-pick]')(p);await p.waitForTimeout(400);await p.evaluate(()=>{const q=document.getElementById('ppPickQ');q.value='National Salt';q.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);await click('#ppPickList [data-pp-picked$="|115"]')(p);await p.waitForTimeout(900);
   await must('laal line ka item',{n:3,red:0,ctn:'16,1,8',tot:/(31,000|30,999\.99)/,chip:/3 line jama/});
   await click('#list .pp-mgc')(p);await p.waitForTimeout(500)},want:/10 \+ 5 \+ 1[\s\S]*Large[\s\S]*Medium[\s\S]*Zxqv/},
 /* v2.593.0: 📄 kaghaz: godam → har laal nishan → item chuno → total bill ke barabar → naqli PC bill banaye → malik POSTED + check, mulazim sirf bill (post ka hukum KABHI nahi) */
 {k:'ppkaghaz',t:'Purchase: 📄 kaghaz + thappa',go:async p=>{await seq('#dailyNav','[data-dy-e="cp-5"]')(p);await p.waitForTimeout(1200);await click('[data-dy-e="cp-5"] [data-pp-from]')(p);await p.waitForTimeout(3500);
   const st=()=>p.evaluate(()=>({n:document.querySelectorAll('.kg-ls .kg-r').length,red:document.querySelectorAll('.kg-ls .kg-r.q').length,q:!!document.querySelector('.kg-tq'),go:document.querySelector('.kg-go')?.textContent||'',tot:document.querySelector('.kg-tt')?.textContent||'',stamp:document.querySelector('.kg-stamp')?.textContent||''}));
   const must=async(w,o)=>{const s=await st();for(const k in o)if(!(o[k] instanceof RegExp?o[k].test(s[k]):s[k]===o[k]))throw Error('JAAL: '+w+' — '+k+' = '+s[k])};
   await must('kaghaz khula',{n:5,q:true,go:/Laal nishan/,tot:/farq Rs 1,040/});
   await click('[data-kg="gd"]')(p);await p.waitForTimeout(500);await must('godam chuna',{q:false});
   for(let i=0;i<6;i++){const k=await p.evaluate(()=>{const b=document.querySelector('.kg-pn .kg-o.m');if(b){b.click();return 1}const f=document.querySelector('.kg-pn [data-kg="find"]');if(f){f.click();return 2}return 0});await p.waitForTimeout(500);if(k===2){await p.evaluate(()=>{const q=document.getElementById('ppPickQ');q.value='National Salt';q.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);await click('#ppPickList [data-pp-picked$="|115"]')(p);await p.waitForTimeout(900)}if(!k)break}
   await must('sab sawal ho gaye',{n:5,red:0,go:/(Thappa lagao: Post|POS mein bhejo) · Rs 31,000/,tot:/31,000.*Bill se barabar/});
   /* v2.596.0: khule item mein 1 Ctn / 1 Pcs ke rate — piece badla to carton wahi rahe, khareed dono saath badle, POS ko dono jayein */
   await click('[data-kg="open"][data-k="r3"]')(p);await p.waitForTimeout(500);const rt=()=>p.evaluate(()=>[...document.querySelectorAll('.kg-ft input')].map(x=>+x.value));const r0=await rt();if(r0.length!==6)throw Error('JAAL: 1 Ctn / 1 Pcs ke 6 khane nahi: '+r0);
   await typ(p,'.kg-ft [data-pp-wpcs]','36.5');await typ(p,'.kg-ft [data-pp-costc]','816');await p.waitForTimeout(200);let r1=await rt();if(r1[4]!==36.5||r1[1]!==r0[1]||r1[3]!==34)throw Error('JAAL: piece / carton rate ghalat jure: '+r0+' -> '+r1);
   await typ(p,'.kg-ft [data-pp-costc]',String(r0[0]));await p.waitForTimeout(200);r1=await rt();if(Math.abs(r1[3]-r0[3])>0.01)throw Error('JAAL: khareed wapas nahi hui '+r1);await click('[data-kg="shut"]')(p);await p.waitForTimeout(400);await must('piece rate ke baad',{red:0,tot:/31,000.*Bill se barabar/});
   await p.evaluate(()=>{const J=window.__JAAL,done=new Set();window.__pcT=setInterval(()=>{for(const k of [...J.db.keys()]){const v=J.db.get(k);if(done.has(k)||!v||v.status!=='new')continue;if(k.includes('/appPurchases/')){done.add(k);setTimeout(()=>J.put(k,{...J.get(k),status:'done',purchaseId:9901,purchaseNo:'00003150'}),300)}else if(k.includes('/postJobs/')){done.add(k);setTimeout(()=>J.put(k,{...J.get(k),status:'done',ok:1,errors:[]}),300)}}},100)});
   await click('[data-kg="stamp"]')(p);for(let i=0;i<20;i++){await p.waitForTimeout(400);if((await st()).stamp)break}
   const r=await p.evaluate(()=>{const J=window.__JAAL,K=[...J.db.keys()],a=K.filter(k=>k.includes('/appPurchases/')).map(k=>J.get(k)).find(x=>x.purchaseId===9901);return{post:K.filter(k=>k.includes('/postJobs/')&&J.get(k).items?.[0]?.purchaseId===9901).length,chk:K.some(k=>k.endsWith('/billChecks/pos-9901')),tuc:(a?.lines||[]).filter(l=>l.id==='119'||l.id===119).map(l=>l.wpcs+' '+l.wctn).join(),lines:(a?.lines||[]).map(l=>l.id+':'+l.qty).join(','),total:a?.total,own:window.__JAAL_WHO.role==='owner'}});
   if(r.post!==(r.own?1:0)||r.chk!==r.own)throw Error('JAAL: post / check ghalat: '+JSON.stringify(r));if(r.lines!=='115:320,116:144,119:192'||Math.abs(r.total-31000)>0.05)throw Error('JAAL: POS ko ghalat lines: '+JSON.stringify(r));
   if(r.tuc!=='36.5 '+r0[1])throw Error('JAAL: naya piece rate POS ko nahi gaya: '+r.tuc);
   await must('mohar',{stamp:r.own?/^POSTED/:/^BILL BAN GAYA/,go:/Wapas Daily Sale/});await p.evaluate(()=>clearInterval(window.__pcT));await p.waitForTimeout(600)},want:/POSTED|BILL BAN GAYA/},
 /* v2.598.0: kaghaz ke chips — W Ctn / W Pcs alag, Discount + Mazdoori + Kiraya, ek item ka alag godam; EK patli line (koi likhai kati nahi), total aur POS ko jane wali lines sahi */
 {k:'ppchip',t:'Purchase: kaghaz ke chips',go:async p=>{const w=ms=>p.waitForTimeout(ms),tap=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('JAAL: button nahi '+s);e.click()},s);await w(350)},bad=m=>{throw Error('JAAL: '+m)};
   const line=async m=>{const r=await p.evaluate(()=>{const t=document.querySelector('.kg-tr'),b=[...t.querySelectorAll('.kg-tc')];return{n:b.length,h:Math.round(document.querySelector('.kg-tw').offsetHeight),cut:b.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent),tops:new Set(b.map(x=>x.offsetTop+x.parentElement.offsetTop)).size,fs:parseFloat(getComputedStyle(b[0]).fontSize),t:b.map(x=>x.textContent).join(' | ')}});if(r.n!==5||r.h>40||r.cut.length||r.tops!==1||r.fs<10.5)bad('chips ki line '+m+': '+JSON.stringify(r));return r};
   await seq('#dailyNav','[data-dy-e="cp-5"]')(p);await w(1200);await click('[data-dy-e="cp-5"] [data-pp-from]')(p);await w(3500);await tap('.kg-tq [data-kg="gd"][data-g="2"]');
   for(let i=0;i<6;i++){const k=await p.evaluate(()=>{const b=document.querySelector('.kg-pn .kg-o.m');if(b){b.click();return 1}const f=document.querySelector('.kg-pn [data-kg="find"]');if(f){f.click();return 2}return 0});await w(500);if(k===2){await p.evaluate(()=>{const q=document.getElementById('ppPickQ');q.value='National Salt';q.dispatchEvent(new Event('input',{bubbles:true}))});await w(300);await click('#ppPickList [data-pp-picked$="|115"]')(p);await w(900)}if(!k)break}
   if(await p.$('.kg-r.is-op'))await tap('[data-kg="shut"]');await line('khali');
   await tap('[data-pp-wchip="c"]');await tap('[data-pp-wset="1"]');await tap('[data-pp-wchip="p"]');await tap('[data-pp-wset="2"]');
   await tap('[data-kg="open"][data-k="r1"]');let v=await p.evaluate(()=>[...document.querySelectorAll('.kg-ft input')].map(x=>+x.value));if(v[1]!==9191||v[4]!==65)bad('Ctn 1% / Pcs 2% ghalat: '+v);await tap('[data-kg="shut"]');
   for(const [k,x] of [['d','500'],['m','300'],['k','200']]){await tap('[data-pp-xchip="'+k+'"]');await p.fill('#ppXin',x);await tap('[data-pp-xok]')}
   await line('bhari hui');const go=await p.evaluate(()=>document.querySelector('.kg-go').textContent);if(!/30,800/.test(go))bad('31,000 − 500 + 300 = 30,800 chahiye: '+go);
   await tap('[data-kg="open"][data-k="r1"]');v=await p.evaluate(()=>document.querySelector('[data-kg-n="k"]')?.textContent||'');if(v)bad('−500 +300 +200 = 0, asal khareed likhi hui jaisi: '+v);
   await tap('.kg-gl [data-g="3"]');await tap('[data-kg="shut"]');await tap('[data-kg="open"][data-k="r2"]');await tap('.kg-gl [data-g="1"]');await tap('[data-kg="shut"]');
   const bg=()=>p.evaluate(()=>[...document.querySelectorAll('.kg-ls .kg-r')].map(x=>x.querySelector('.kg-lg')?.textContent||'').join('|'));let b=await bg();if(b!=='|Godam 2|NOOR TRADERS||')bad('item ka alag godam: '+b);
   await tap('[data-kg="gdx"]');if(!(await p.$('.kg-hr .pp-wdrop [data-g="3"]')))bad('godam ki chhoti list nahi khuli');if(await p.$('.kg-tq'))bad('laal dabba khul gaya');await tap('[data-kg="gdx"]');b=await bg();
   await tap('[data-kg="open"][data-k="r3"]');await tap('.kg-gl [data-g="1"]');await tap('[data-kg="shut"]');await tap('[data-kg="add"]');await p.fill('#search','Prince');await w(900);await p.evaluate(()=>{const x=document.querySelector('[data-pp-add]');if(!x)throw Error('JAAL: nayi line ke liye item nahi mila');x.click()});await w(700);b=(await bg()).split('|');if(b.length!==6||b[5]||b[3]!=='NOOR TRADERS')bad('nayi line upar wale godam mein nahi: '+b.join('|'));
   await p.evaluate(()=>{const e=document.querySelector('.kg-r.is-op [data-kg="shut"]');if(e)e.click();window.scrollTo(0,0)});await w(400)},want:/W Ctn 1%[\s\S]*W Pcs 2%[\s\S]*Disc −500[\s\S]*Mazd \+300[\s\S]*Kir \+200/},
 {k:'ppnew',t:'POS Purchase (naya bill)',go:seq('#purchaseNav','#actions button'),want:/Supplier/i,pc:1},
 {k:'sale',t:'Sale',nav:'saleNav',pc:1},
 /* v2.601.0: 🪟 ek browser mein do khirkiyan (win.js) — har khirki ka apna adhoora bill, refresh par apna hi, ek ka Save doosri ko na chhuye, band khirki ka bill agli ko, peela dabba kabhi nahi */
 {k:'dotab',t:'🪟 Do khirkiyan: apna apna bill',go:async p=>{const w=(q,ms)=>q.waitForTimeout(ms),bad=(m,x)=>{throw Error('JAAL: '+m+' '+JSON.stringify(x))},ctx=p.context(),errs=[];
   const up=async q=>{for(let i=0;i<100;i++){if(await q.evaluate(()=>!document.querySelector('main').hidden&&/synced|saved|cached/i.test(document.getElementById('syncStatus')?.textContent||'')).catch(()=>false))break;await w(q,120)}await w(q,1500);await quiet(q)};
   const sale=async q=>{await q.evaluate(()=>document.getElementById('saleNav').click());await w(q,800)},re=async q=>{await q.reload();await up(q);await sale(q)};
   const add=async(q,n)=>{await typ(q,'#search',n);await w(q,650);await click('.sale-found .sale-hit')(q);await w(q,350)};
   const st=q=>q.evaluate(()=>{const d=k=>JSON.parse(localStorage.getItem(k)||'null')?.cart?.length||0;return{no:+sessionStorage.getItem('sam-win'),n:document.querySelectorAll('#list .sale-line').length,d1:d('sam-sale-draft'),d2:d('sam-sale-draft~2'),box:!!document.getElementById('tabWarn')}});
   const eq=(m,s,o)=>{for(const k in o)if(s[k]!==o[k])bad(m+' ('+k+')',s)};
   await sale(p);await add(p,'mujahid tea');await add(p,'national salt');eq('pehli khirki',await st(p),{no:1,n:2,d1:2});
   const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.accept().catch(()=>{}));await q.goto(p.url());await up(q);await sale(q);eq('doosri khirki khali khule',await st(q),{no:2,n:0,d1:2,box:false});
   await add(q,'mujahid tea');eq('doosri ka apna item',await st(q),{n:1,d1:2,d2:1});await re(p);eq('pehli refresh par apna bill',await st(p),{no:1,n:2,box:false});await re(q);eq('doosri refresh par apna bill',await st(q),{no:2,n:1});
   await click('[data-sale-save]')(q);for(let i=0;i<20&&(await st(q)).d2;i++)await w(q,300);await w(q,700);const k=await q.evaluate(()=>[...window.__JAAL.db].filter(([k,v])=>k.includes('/appSales/')&&v&&v.status==='new'&&v.lines?.length===1).length);if(k!==1)bad('doosri ka bill ek dafa jana tha',k);eq('Save ne pehli ka bill nahi chhua',await st(q),{n:0,d1:2,d2:0});
   await add(q,'national salt');await q.close();await p.evaluate(()=>{localStorage.setItem('sam-win-bye~2',String(Date.now()-60000));const d=JSON.parse(localStorage.getItem('sam-sale-draft'));d.cart=[];localStorage.setItem('sam-sale-draft',JSON.stringify(d))});await re(p);eq('band khirki ka bill',await st(p),{no:1,n:1,d1:1,d2:0});
   if(errs.length)bad('JS ghalti',errs)},want:/National Salt/i,who:'owner',pc:1},
 {k:'salec',t:'Nayi Sale patli (bill + khuli line)',go:async p=>{await click('#saleNav')(p);await p.waitForTimeout(900);for(const q of ['a','o','e','i','r','s']){await p.evaluate(v=>{const s=document.getElementById('search');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))},q);await p.waitForTimeout(500);await p.evaluate(()=>{const h=document.querySelectorAll('.sale-found .sale-hit'),b=h[Math.min(h.length-1,document.querySelectorAll('.sl-r').length)];if(!b)throw Error('JAAL: search se item nahi mila');b.click()});await p.waitForTimeout(350)}await p.evaluate(()=>{const b=document.querySelector('[data-sl-step$=":pcs:1"]');if(!b)throw Error('JAAL: + button nahi mila');b.click();b.click()})},want:/Save \+ Print[\s\S]*|6 items/},
 {k:'salescan',t:'Nayi Sale: camera screen ke andar (scan)',go:async p=>{await click('#saleNav')(p);await p.waitForTimeout(900);
   await p.evaluate(()=>{window.__bc='';window.BarcodeDetector=class{static async getSupportedFormats(){return['ean_13','code_128']}async detect(){return window.__bc?[{rawValue:window.__bc}]:[]}};
     /* v2.600.0: 'item hata ya nahi' ka naqsha (32x18 canvas) — __pic 90 = item saamne, 220 = item hat gaya */
     window.__pic=90;const g0=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(...a){const r=g0.apply(this,a);if(this.canvas.width===32&&this.canvas.height===18)for(let i=0;i<r.data.length;i++){const x=(i>>2)%32;r.data[i]=window.__pic===220&&x>9&&x<23?230:90}return r}});
   await click('label.search [data-sale-camera]')(p);await p.waitForTimeout(1800);
   const st=()=>p.evaluate(()=>({inl:!!document.querySelector('.scan-inl'),box:!!document.querySelector('.scan-box'),vw:document.querySelector('.scan-inl video')?.videoWidth||0,n:document.querySelectorAll('#list .sl-r').length,q:[...document.querySelectorAll('#list .sl-r [id^=saleQ]')].map(e=>e.textContent),p1:!!document.querySelector('#list .sl-p1'),st:document.querySelector('.scan-inl')?.dataset.st||'',msg:document.querySelector('.scan-inl .scan-msg')?.textContent||'',foot:document.getElementById('actions').textContent,top:Math.round(document.querySelector('.scan-inl')?.getBoundingClientRect().top??-99),h:Math.round(document.querySelector('.scan-inl .si-band')?.getBoundingClientRect().height||0)}));
   const feed=async(c,ms)=>{await p.evaluate(v=>{window.__bc=v},c);await p.waitForTimeout(ms||700);await p.evaluate(()=>{window.__bc=''})};
   let s=await st();if(!s.inl||s.box)throw Error('JAAL: camera Sale ke andar nahi khula '+JSON.stringify(s));if(!s.vw)throw Error('JAAL: camera ki tasveer nahi aayi');if(s.h<80)throw Error('JAAL: camera ki patti chhoti '+s.h);
   await feed('8960000000000');s=await st();if(s.n!==1||s.st!=='ok')throw Error('JAAL: pehla scan bill mein nahi aaya '+JSON.stringify(s));
   /* gap: barcode ms bhar ghaib, tasveer pic (90 = wahi, 220 = item hat gaya), phir wohi barcode */
   const A='8960000000000',again=async(ms,pic)=>{await p.evaluate(([A])=>{window.__bc=A;window.__pic=90},[A]);await p.waitForTimeout(450);await p.evaluate(v=>{window.__bc='';window.__pic=v},pic);await p.waitForTimeout(ms);await p.evaluate(A=>{window.__pic=90;window.__bc=A},A);await p.waitForTimeout(350)};
   const step=()=>p.evaluate(()=>{const b=document.querySelector('.scan-inl .si-st');return{on:!!b&&!b.hidden,n:b?.querySelector('.si-n')?.textContent,min:b?.querySelector('[data-si="-1"]')?.disabled,x:document.querySelector('.scan-inl .si-x')?.textContent,go:document.querySelector('.scan-inl .si-x')?.classList.contains('go')}});
   const q1=async(w,m)=>{s=await st();if(s.n!==1||!new RegExp('^'+w+' ').test(s.q[0]||''))throw Error('JAAL: '+m+' '+JSON.stringify(s))};
   let z=await step();if(!z.on||z.n!=='1'||!z.min)throw Error('JAAL: camera ki patti par − 1 + nahi '+JSON.stringify(z));
   await again(900,90);await q1(1,'saamne pakri item dobara gin li');await again(250,220);await q1(1,'pal bhar ka hilna gin liya');
   await again(800,220);await q1(2,'jaldi doosra piece = +1 nahi hua');if(!s.p1||!/\+1/.test(s.msg))throw Error('JAAL: +1 ka paigham nahi '+s.msg);z=await step();if(z.n!=='2'||z.x!=='×2'||!z.go||z.min)throw Error('JAAL: ×2 nahi dikha '+JSON.stringify(z));
   await p.evaluate(()=>{window.__bc=''});await click('.scan-inl [data-si="1"]')(p);await click('.scan-inl [data-si="1"]')(p);await p.waitForTimeout(150);await q1(4,'patti ka + nahi chala');await click('.scan-inl [data-si="-1"]')(p);await p.waitForTimeout(150);await q1(3,'patti ka − nahi chala');z=await step();if(z.n!=='3')throw Error('JAAL: patti ki ginti '+JSON.stringify(z));
   if(await p.evaluate(()=>{const a=document.querySelector('.scan-inl .si-st').getBoundingClientRect();return[...document.querySelectorAll('.scan-inl .si-band button.sib')].some(b=>{const r=b.getBoundingClientRect();return r.width&&r.left<a.right+2&&r.top<a.bottom&&r.bottom>a.top})}))throw Error('JAAL: − N + camera ke button par chadh gaya');
   await p.evaluate(()=>{window.__pic=220});await p.waitForTimeout(1700);await p.evaluate(()=>{window.__pic=90});await feed(A);await q1(4,'der baad wohi item +1 nahi hua');
   await feed('8960000000137');s=await st();if(s.n!==2)throw Error('JAAL: doosra item nahi aaya '+JSON.stringify(s));if(!/Save \+ Print/.test(s.foot)||!/2 items/.test(s.foot))throw Error('JAAL: neeche ki patti ghalat '+s.foot);
   /* packet wala item: har scan alag line, patti par kitni dafa; − = aakhri line hatao */
   await feed('8960000002877');await p.evaluate(()=>{window.__pic=220});await p.waitForTimeout(700);await p.evaluate(()=>{window.__pic=90});await feed('8960000002877');s=await st();z=await step();if(s.n!==4||z.n!=='2'||z.x!=='×2')throw Error('JAAL: packet wala item alag line nahi '+JSON.stringify([s,z]));
   await click('.scan-inl [data-si="-1"]')(p);await p.waitForTimeout(250);s=await st();z=await step();if(s.n!==3||z.n!=='1'||!z.min)throw Error('JAAL: packet ki aakhri line nahi hati '+JSON.stringify([s,z]));
   await p.evaluate(()=>{const b=document.querySelector('#list .sl-r.is-in [data-sale-del]');b.click()});await p.waitForTimeout(700);s=await st();z=await step();if(s.n!==2||z.on)throw Error('JAAL: line hati magar patti ka − N + reh gaya '+JSON.stringify([s,z]));
   await p.waitForTimeout(2600);await feed('5551112223334',900);s=await st();if(s.st!=='bad'||s.n!==2)throw Error('JAAL: ghalat barcode ka laal paigham nahi '+JSON.stringify(s));
   await p.evaluate(()=>{const b=document.querySelector('.scan-inl .scan-close');b.click()});await p.waitForTimeout(250);s=await st();if(s.inl)throw Error('JAAL: X se camera band nahi hua');if(s.n!==2)throw Error('JAAL: camera band karne par bill badal gaya');
   await click('label.search [data-sale-camera]')(p);await p.waitForTimeout(1500);await feed('8960000000274');s=await st();if(!s.inl||s.n!==3)throw Error('JAAL: dobara khol kar scan nahi hua '+JSON.stringify(s))},want:/Save \+ Print/},
 {k:'salek',t:'Nayi Sale: carton ka alag rate',go:async p=>{await click('#saleNav')(p);await p.waitForTimeout(900);await p.evaluate(v=>{const s=document.getElementById('search');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))},'mujahid tea');await p.waitForTimeout(500);await click('.sale-found .sale-hit')(p);await p.waitForTimeout(350);await p.evaluate(()=>{const b=document.querySelector('[data-sl-step$=":ctn:1"]');if(!b)throw Error('JAAL: CTN ka + nahi mila');b.click();b.click();const set=(q,v)=>{const e=document.querySelector(q);if(!e)throw Error('JAAL: khana nahi mila '+q);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};const pr0=Number(document.querySelector('[data-sale-rate]').value);set('[data-sale-crate]','16000');if(Number(document.querySelector('[data-sale-rate]').value)!==pr0)throw Error('JAAL: carton rate se piece rate badal gaya');const amt=()=>Number((document.querySelector('[id^=saleAmt]').textContent||'').replace(/,/g,''));if(amt()!==2*16000+pr0)throw Error('JAAL: carton rate ka total ghalat '+amt());set('[data-sale-rate]',String(pr0+5));if(amt()!==2*16000+pr0+5)throw Error('JAAL: piece rate se carton rate badal gaya '+amt());if(!/x 16,000/.test(document.querySelector('[id^=saleQ]').textContent))throw Error('JAAL: line par carton rate nahi')})},want:/CTN rate/,who:'owner'},
 {k:'salep',t:'Nayi Sale: ⋮ Counter · printer + Wapsi',go:async p=>{await click('#saleNav')(p);await p.waitForTimeout(900);await p.evaluate(v=>{const s=document.getElementById('search');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))},'o');await p.waitForTimeout(500);await click('.sale-found .sale-hit')(p);await p.waitForTimeout(350);await click('[data-sale-neg]')(p);await p.waitForTimeout(350);await p.evaluate(()=>{if(!/Wapsi/.test(document.querySelector('.sl-r.neg .sl-m small')?.textContent||''))throw Error('JAAL: Wapsi ki line laal nahi hui');if(!window.ntShellFocus('sale.prn'))throw Error('JAAL: ⋮ ka Counter · printer nahi khula')})},want:/Bill print/},
 {k:'bills',t:'Bills (aaj ke bill)',go:seq('#saleNav','[data-sale-today]'),want:/#1500\d\d/,pc:1},
 {k:'ibills',t:'Item wale bills (raqam)',go:seq('#saleNav','[data-sale-today]','[data-nb-ib]','[data-ib-it="105"]','[data-ib-done]'),want:/Rafhan Corn Oil 5L · \d+ · Rs [\d,]+/,who:'owner',pc:1},
 {k:'ibrep',t:'Item report (PDF preview)',go:seq('#saleNav','[data-sale-today]','[data-nb-ib]','[data-ib-it="105"]','[data-ib-rep="pdf"]'),want:/150003[\s\S]*Bill kul|Bill kul[\s\S]*150003/,who:'owner',pc:1},
 {k:'wsale',t:'WhatsApp Parchi Sale',nav:'wsaleNav'},
 {k:'lblwa',t:'Barcode label WhatsApp se',go:seq('#wsaleNav','[data-ws-lblwa]'),want:/Namoona Larka Teen[\s\S]*Rafhan Corn Oil/,who:'owner'},
 {k:'stock',t:'Stock',nav:'stockNav',want:'.stock-row',pc:1},
 {k:'stock1',t:'Stock (item khula)',go:seq('#stockNav','[data-sk-tap]'),want:'[data-sk-tap][aria-expanded="true"]'},
 {k:'band',t:'Band items (kis ne band / chalu kiya)',go:seq('#stockNav','[data-stock-band]'),want:/Haal hi mein chalu hui/},
 {k:'transfer',t:'Transfer notes',nav:'transferNav',want:/Godam 1[\s\S]*501/,pc:1},
 {k:'trkhula',t:'Transfer: note khula + TN se dhoondo',go:async p=>{await click('#transferNav')(p);await p.waitForTimeout(700);await typ(p,'[data-thn-q]','503');await p.waitForTimeout(500);
   await must(p,()=>document.querySelectorAll('.thn-r').length===1&&/503/.test(document.querySelector('.thn-r').innerText),'TN 503 likha to sirf wohi note');await typ(p,'[data-thn-q]','');await p.waitForTimeout(500);await click('[data-thn-o]')(p);await p.waitForTimeout(400)},want:'.thn-op .nx-acts'},
 {k:'trnew',t:'Naya transfer note (items lagao, tadad, Enter)',go:async p=>{await seq('#transferNav','#actions button')(p);await p.waitForTimeout(500);await typ(p,'[data-tr-q]','lux');await p.waitForTimeout(350);await click('[data-tr-pick]')(p);await p.waitForTimeout(300);
   await must(p,()=>document.activeElement.matches('[data-tnn-n]'),'item chuna to cursor tadad par');await p.keyboard.press('Control+A');await p.keyboard.type('1');await p.keyboard.press('Enter');await p.waitForTimeout(250);await must(p,()=>document.activeElement.matches('[data-tr-q]'),'Enter = wapas search');
   await typ(p,'[data-tr-q]','oil');await p.waitForTimeout(350);await click('[data-tr-pick]')(p);await p.waitForTimeout(300);await p.evaluate(()=>document.activeElement.blur());await must(p,()=>/2 items/.test(document.querySelector('.nx-fs').innerText)&&/2 ctn/.test(document.querySelector('.nx-fs').innerText),'neeche 2 items · 2 ctn')},want:'.tnn-o',pc:1},
 {k:'rack',t:'Rack bharo (tadad, Enter = agla, jor)',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);await must(p,()=>/Rack khali/.test(document.querySelector('.rkn').innerText)&&document.querySelectorAll('.rkn-r').length>=8,'Rack khali hissa + 8 line');
   await p.focus('.rkn-q input');await p.keyboard.press('Control+A');await p.keyboard.type('3',{delay:140});await must(p,()=>/ctn/.test(document.querySelector('.nx-fs').innerText)&&!document.querySelector('[data-rk-goall]').disabled,'neeche jor');await p.keyboard.press('Enter');await p.waitForTimeout(400);await must(p,()=>document.activeElement===document.querySelectorAll('.rkn-q input')[1],'Enter = agla khana');await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(500)},want:'.rkn-r',pc:1},
 {k:'rackk',t:'Rack: item khula',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);await p.evaluate(()=>[...document.querySelectorAll('.rkn-n')].find(b=>/Tapal/.test(b.textContent)).click());await p.waitForTimeout(400)},want:/18 bache[\s\S]*Rack poora/},
 {k:'rackq',t:'Rack: dhoondo + Lao',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);await typ(p,'[data-rk-q]','dettol');await p.waitForTimeout(500);await must(p,()=>/Abhi list mein nahi/.test(document.querySelector('.rkn').innerText),'wajah wala hissa');await click('[data-rk-add]')(p);await p.waitForTimeout(500);await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(500)},want:/Abhi laye[\s\S]*Dettol/},
 {k:'rackp',t:'Rack: Packet %',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);await click('[data-rk-tab="pct"]')(p);await p.waitForTimeout(500)},want:/Packet %[\s\S]*Daal Chana/},
 {k:'rackh',t:'Rack: kai items godam se hatao',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);const god=v=>p.evaluate(v=>{const s=document.querySelector('[data-rkn-g]');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))},v).then(()=>p.waitForTimeout(400)),nm=()=>p.evaluate(()=>[...document.querySelectorAll('.rkn-r .rkn-t b')].map(b=>b.textContent));
   await god('2');const A=await nm(),b=await p.locator('.rkn-n').nth(1).boundingBox();await p.mouse.move(b.x+60,b.y+20);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(350);await must(p,()=>/Godam 1 se hatao \(1\)/.test(document.querySelector('.rkn-hf').textContent)&&!document.querySelector('.rkn-q'),'daba kar rakhna = chunna shuru');
   await p.locator('.rkn-sl').nth(3).click();await click('[data-rkh-go]')(p);await p.waitForTimeout(400);let B=await nm();if(B.length!==A.length-2||B.includes(A[1])||B.includes(A[3]))throw Error('JAAL: 2 item hatne the — '+A.length+' -> '+B.length);
   await click('[data-rkh-un]')(p);await p.waitForTimeout(400);B=await nm();if(B.join()!==A.join())throw Error('JAAL: Wapas lao se list pehle jaisi nahi');
   await click('[data-rkh-on]')(p);await p.waitForTimeout(300);await click('#close')(p);await p.waitForTimeout(400);await must(p,()=>document.getElementById('dialog').open&&!document.querySelector('.rkn-sl'),'upar ka ‹ = sirf chunna band');await click('[data-rkh-on]')(p);await p.waitForTimeout(300);await p.locator('.rkn-sl').nth(1).click()},want:/Godam 1: [\s\S]*Godam 1 se hatao \(1\)/,who:'owner'},
 {k:'rackhs',t:'Rack: hatana mulazim ko band',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);const b=await p.locator('.rkn-n').nth(1).boundingBox();await p.mouse.move(b.x+60,b.y+20);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(350);await must(p,()=>!document.querySelector('.rkn-sl')&&!document.querySelector('[data-rkh-on]'),'bina ijazat hatana band')},want:'.rkn-r',who:'staff'},
 {k:'rackm',t:'Rack: ⋮',go:async p=>{await seq('#transferNav','[data-th="rack"]')(p);await p.waitForTimeout(900);await click('#dlgMn')(p);await p.waitForTimeout(400)},want:'#mnRoot.nxm .mn-tile'},
 {k:'notes',t:'Reminder',nav:'notesNav',want:/Ahmed Kiryana/},
 {k:'expense',t:'Akhrajat',nav:'expenseNav',want:/Bijli ka bill/},
 {k:'dasti',t:'Dasti Payment',nav:'dastiNav',want:/Chaudhry Traders/},
 {k:'hbl',t:'Bank (HBL)',nav:'hblNav'},
 {k:'barcode',t:'Barcode',nav:'barcodeNav'},
 {k:'history',t:'History',nav:'historyNav'},
 {k:'nazar',t:'Nigrani',nav:'nazarNav'},
 {k:'galla',t:'Galla',nav:'gallaNav'},
 {k:'larka',t:'Larka Sale',nav:'larkaNav'},
 {k:'irep',t:'Item report',nav:'irepNav'},
 {k:'factory',t:'Factory',nav:'factoryNav'},
 {k:'gaari',t:'Gaari',nav:'gaariNav'},
 {k:'web',t:'Online Dukan',nav:'webNav'},
 {k:'a4',t:'A4 Print',nav:'a4Nav'},
 {k:'awaz',t:'Meri baatein',nav:'awazNav'},
 {k:'bacha',t:'Bachon ke phone',nav:'bachaNav'},
 {k:'bachac',t:'Bache ka card (apna time + Shorts)',go:seq('#bachaNav','[data-kd-open="NAMOONAAAA"] .kd-l1','[data-kd-open="NAMOONAAAA"] [data-kd-act="oo:ig"]'),want:/TikTok 12 \/ 30 min[\s\S]*Shorts ✅ ON[\s\S]*Instagram 6 \/ 30 min[\s\S]*Sirf chat ✅ ON[\s\S]*15 min sirf aaj[\s\S]*row_feed/,who:'owner'},
 {k:'bachad',t:'Bache ka card (purana macro)',go:seq('#bachaNav','[data-kd-open="NAMOONABBB"] .kd-l1'),want:/TikTok ⛔ band[\s\S]*macro v15 ke baad/,who:'owner'},
 {k:'dlv',t:'Delivery',nav:'dlvNav'},
 {k:'fv',t:'Factory video',nav:'fvNav'},
 {k:'mf',t:'Meri feed',nav:'mfNav'},
 {k:'vs',t:'Video samjhao',nav:'vsNav'},
 {k:'sd',t:'Screenshot diary',nav:'sdNav'},
 {k:'wcl',t:'WhatsApp saaf',nav:'wclNav'},
 {k:'pcr',t:'PC chalao',nav:'pcrNav',want:'dialog#pcrDlg[open]',who:'owner'},
 {k:'gn',t:'Loading ginti',nav:'gnNav'},
 {k:'gv',t:'Godam videos',nav:'gvNav'},
 {k:'hz',t:'Hazri',nav:'hzNav',want:/Namoona Larka/},
 {k:'mnapp',t:'⋮ App: Settings, Device, waqt, version',go:async p=>{await click('#stockNav')(p);await p.waitForTimeout(700);await click('#settings')(p);await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('.mn-inf').scrollIntoView({block:'end'}));await must(p,()=>{const t=document.querySelector('.mn-inf').innerText;return /Device\s*[0-9A-Z]{3}-[0-9A-Z]{3}/.test(t)&&/v\d+\.\d+\.\d+/.test(t)&&/Khulne ka waqt/.test(t)},'⋮ mein Device / waqt / version');
   await click('[data-mn-app="boot"]')(p);await p.waitForTimeout(500);await must(p,()=>document.getElementById('dialog').open&&/khulne ka waqt/i.test(document.getElementById('dialogTitle').textContent),'waqt dabaya to tafseel khuli');await p.evaluate(()=>document.getElementById('dialog').close());await p.waitForTimeout(300);await click('#settings')(p);await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('.mn-inf').scrollIntoView({block:'end'}))},want:'#mnRoot .mn-inf',pc:1},
 {k:'set',t:'Settings',go:call('ntSettingsOpen'),want:'dialog[open]'},
 {k:'staff',t:'Settings → Mulazim',go:async p=>{await call('ntSettingsOpen')(p);await p.waitForTimeout(900);await click('#staffList')(p)},want:/Counter ka phone|Namoona Mulazim/,who:'owner'},
 {k:'pc',t:'Settings → PC scripts',go:async p=>{await call('ntSettingsOpen')(p);await p.waitForTimeout(900);await click('#pcBtn')(p)},want:/PC/,who:'owner'},
 /* v2.599.0: 🔄 LETI bill photo (farzi, yahin banti hai) + naqli Gemini: tasveer khud seedhi -> AI ko khari jaye · pehla jawab EK LINE KHISKA = khud dobara · "1+0" = carton, sawal nahi · chhota naam = mashwara */
 {k:'ppleta',t:'Purchase: 🔄 leti photo + 1+0',go:async p=>{const G=await letaBill(p,n=>n===1);const s=await letaHaal(p);
   if(G.bill.length!==2||G.rukh!==1)throw Error('JAAL: AI ko '+G.bill.length+' dafa bill, '+G.rukh+' dafa rukh (2 / 1 chahiye)');if(G.bill.some(x=>x.w>x.h||x.leti))throw Error('JAAL: AI ko tasveer leti gayi '+JSON.stringify(G.bill));
   if(s.pic!=='khari')throw Error('JAAL: kaghaz ki tasveer '+s.pic);if(/ginti kya hoti hai|KHISKE/.test(s.txt))throw Error('JAAL: faltu sawal: '+s.txt.slice(0,200));
   if(!/Lux Soap Rose 150gm 1 CTN × 2,184/.test(s.txt)||!/Colgate 150gm 24 PCS × 176\.5/.test(s.txt)||!/Prince Biscuit 2 CTN \+ 6 PCS/.test(s.txt))throw Error('JAAL: ginti / rate ghalat: '+s.txt.slice(0,500));
   await p.evaluate(()=>{const r=[...document.querySelectorAll('.kg-ls .kg-r')].find(x=>/Item chunein/.test(x.textContent));if(!r)throw Error('JAAL: bina item wali line nahi');r.querySelector('[data-kg="open"]').click()});await p.waitForTimeout(500)},want:/SUN- SHAMP LRG[\s\S]*Sunsilk 360ml/},
 {k:'ppkhis',t:'Purchase: ⚠️ khiski lines',go:async p=>{await letaBill(p,n=>n<=2);let s=await letaHaal(p);if(!/EK LINE KHISKE/.test(s.txt))throw Error('JAAL: khiski lines ka sawal nahi aaya');const n=s.n;
   await click('[data-kg="slipre"]')(p);await p.waitForTimeout(4000);s=await letaHaal(p);if(/EK LINE KHISKE/.test(s.txt)||s.n!==n||!/Lux Soap Rose 150gm 1 CTN × 2,184/.test(s.txt))throw Error('JAAL: dobara parhne ke baad '+s.n+' lines (pehle '+n+'): '+s.txt.slice(0,300))},want:/Lux Soap Rose/},
];
/* farzi leta bill: [bill ka naam, itemId, ginti, rate, raqam] */
const LETA=[['LUX-SOAP ROSE',103,'1+0',45.5,2184],['COLG 150GM',112,'0+24',176.5,4236],['PRINCE BSCT',118,'2+6',22.1,1193.4],['DETOL SOAP',114,'0+12',99,1188],['RIO HR',117,'1+0',33.2,796.8],['SUN- SHAMP LRG','','0+6',612,3672]];
async function letaBill(p,khis){const G={bill:[],rukh:0};
 await seq('#purchaseNav','#actions button')(p);await p.waitForTimeout(1200);
 await p.evaluate(()=>{const k=[...window.__JAAL.db.keys()].find(k=>/\/blueAccess\//.test(k)).replace(/blueAccess\/.*/,'blueAccess/aiConfig');window.__JAAL.db.set(k,{key:'jaal-naqli',model:'gemini-3.5-flash',billModel:'gemini-3.5-pro'})});
 const png=Buffer.from((await p.evaluate(L=>{const c=document.createElement('canvas');c.width=1000;c.height=1400;const g=c.getContext('2d');g.fillStyle='#8d9092';g.fillRect(0,0,1000,1400);g.fillStyle='#f4f4f1';g.fillRect(140,60,720,1280);g.fillStyle='#111';g.font='bold 44px serif';g.fillText('NAMOONA FOODS',300,150);g.font='26px serif';g.fillText('Bill No 551   26/12/2026',300,200);
   const row=(y,a,b)=>{g.font=(b?'bold ':'')+'28px serif';[[170,a[0]],[500,a[1]],[600,a[2]],[730,a[3]]].forEach(([x,t])=>g.fillText(String(t),x,y));g.fillRect(160,y+14,680,2)};row(290,['Name of Item','Qty','Rate','Amount'],1);let t=0;L.forEach((x,i)=>{row(350+i*56,[x[0],x[2],x[3],x[4]]);t+=x[4]});row(350+L.length*56+20,['Total','','',t],1);
   const o=document.createElement('canvas');o.width=1400;o.height=1000;const q=o.getContext('2d');q.translate(1400,0);q.rotate(Math.PI/2);q.drawImage(c,0,0);return o.toDataURL('image/png').split(',')[1]},LETA)),'base64');
 await p.route('**/generativelanguage.googleapis.com/**',async rt=>{const b=JSON.parse(rt.request().postData()||'{}'),P=b.contents?.[0]?.parts||[],txt=P.map(x=>x.text||'').join(' '),im=P.find(x=>x.inline_data)?.inline_data;let out;
  if(/EK HI bill teen dafa/.test(txt)){G.rukh++;out={s:'B'}}
  else{const z=await p.evaluate(async d=>{const i=new Image();i.src='data:image/jpeg;base64,'+d;await i.decode();const v=performance.getEntriesByType('resource').map(x=>x.name).find(x=>/bill-seedha/.test(x)),M=await import(v);return{w:i.naturalWidth,h:i.naturalHeight,leti:M.naapo(i).side}},im.data);G.bill.push(z);const k=khis(G.bill.length)?1:0;
   out={supplier:'Namoona Foods',date:'2026-12-26',total:13270.2,xtra:[],ulta:[],lines:LETA.map((x,i)=>{const y=LETA[(i+LETA.length-k)%LETA.length];return{name:x[0],roman:'',itemId:String(x[1]),qtxt:y[2],qty:0,ctn:0,pcs:0,rate:y[3],total:y[4],y:250+i*40,page:1}})}}
  await rt.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(out)}]}}]})})});
 await click('[data-pp-ai]')(p);await p.waitForTimeout(500);const [fc]=await Promise.all([p.waitForEvent('filechooser'),click('[data-pp-aigal]')(p)]);await fc.setFiles({name:'bill.png',mimeType:'image/png',buffer:png});await p.waitForTimeout(6500);return G}
const letaHaal=p=>p.evaluate(async()=>{const cv=document.querySelector('.kg-ls canvas');const x=document.querySelector('[data-kg-paper]');const pic=await new Promise(o=>{const r=indexedDB.open('sam-pp-bills-v1');r.onsuccess=()=>{const d=r.result,S=d.objectStoreNames[0],q=d.transaction(S).objectStore(S).getAll();q.onsuccess=()=>o((q.result.map(v=>v?.v||v).find(v=>v?.pics)||{}).pics?.[0]||'')};r.onerror=()=>o('')});let P='nahi';if(pic){const i=new Image();i.src=pic;await i.decode();P=i.naturalHeight>i.naturalWidth?'khari':'leti'}return{txt:(x?.innerText||'').replace(/\s+/g,' '),n:document.querySelectorAll('.kg-ls .kg-r').length,pic:P,cv:!!cv}});
const BAD=/TypeError|ReferenceError|SyntaxError|RangeError|is not defined|is not a function|is not iterable|Cannot read prop|Cannot set prop|undefined \(reading|null \(reading|Unexpected token|does not provide an export/;
const QUIET=/Service Worker registration blocked|net::ERR_|Failed to load resource|JAAL: asal login/;

SCREENS.push(...require('./bq.cjs')({click}));   // v2.602.0: ⚡ bill check jaldi
SCREENS.push(...require('./bank.cjs')());   // v2.608.0: 🏦 Bank ki Baqi list
SCREENS.push(...require('./lbl.cjs')({click}));   // v2.614.0: 🏷 Label screen
SCREENS.push(...require('./aud.cjs')({click}));   // v2.604.0: 📋 Audit screen
SCREENS.push(...require('./report.cjs')({click}));   // v2.609.0: 📊 Item Sale + Larka Sale
SCREENS.push(...require('./likhi.cjs')({click}));   // v2.607.0: ✍️ Likhi hui items
SCREENS.push(...require('./stk.cjs')({click}));   // v2.612.0: Stock ki ginti
/* JAAL_EXTRA=/kahin/file.cjs : apne waqti test (repo mein daale baghair) — module.exports=({click,seq,call})=>[{k,t,go,want,who}] */
if(process.env.JAAL_EXTRA)SCREENS.push(...require(path.resolve(process.env.JAAL_EXTRA))({click,seq,call}));

/* =================== QADAM 1: kaghaz ki jaanch =================== */
const sh=(cmd,args)=>new Promise(res=>{let o='';const c=spawn(cmd,args);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('error',e=>res([1,String(e.message)]));c.on('close',code=>res([code,o]))});
async function syntax(){const bad=[],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jaal-syn-'));const list=[];
 const add=(dir,pref)=>{let fl=[];try{fl=fs.readdirSync(path.join(R,dir))}catch{return}for(const f of fl){if(!/\.(js|cjs|mjs)$/.test(f))continue;list.push([path.join(dir,f),/\.mjs$/.test(f)?['mjs']:/\.cjs$/.test(f)?['cjs']:pref])}};
 add('.',['mjs','cjs']);add('dukan',['mjs','cjs']);add('dukan/wholesale',['mjs','cjs']);add('pc',['cjs']);add('tools/jaal',['mjs','cjs']);
 let i=0;await Promise.all(Array.from({length:8},async()=>{while(i<list.length){const n=i++,[f,exts]=list[n];let ok=false,first='';
  for(const x of exts){const t=path.join(tmp,n+'.'+x);fs.copyFileSync(path.join(R,f),t);const [code,o]=await sh(process.execPath,['--check',t]);fs.unlinkSync(t);if(code===0){ok=true;break}if(!first)first=(o.split('\n').find(l=>/Error/.test(l))||o.split('\n')[0]||'').slice(0,140)}
  if(!ok)bad.push(f+' — '+first)}}));
 try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}return {n:list.length,bad}}
function versions(){const bad=[];let V='';try{V=JSON.parse(rd('version.json')).version||''}catch(e){return ['version.json parha nahi gaya: '+e.message]}
 const vj=JSON.parse(rd('version.json'));   /* neeche: vendor/ ki library ka apna ?v= hota hai — wo nahi ginte */
 for(const f of fs.readdirSync(R)){if(!/\.(js|html)$/.test(f)||/^firestore-rules|^_t\.html$/.test(f))continue;const t=rd(f);
  const old=[...new Set([...t.matchAll(/([A-Za-z0-9_\/.-]*)\?v=(\d+\.\d+\.\d+)/g)].filter(m=>!/vendor\//.test(m[1])).map(m=>m[2]).filter(x=>x!==V))];if(old.length)bad.push(f+': purana ?v='+old.join(', ')+' (version.json '+V+')');
  if(/\.js$/.test(f)){const nov=[...t.matchAll(/(?:from\s*|import\s*\(\s*)['"]\.\/([A-Za-z0-9_\/.-]+\.js)['"]/g)].map(m=>m[1]);if(nov.length)bad.push(f+': import bina ?v= — '+[...new Set(nov)].slice(0,4).join(', '))}}
 try{if(!rd('sw.js').includes('sam-blue-khata-'+V))bad.push('sw.js: cache ka naam sam-blue-khata-'+V+' nahi')}catch{}
 try{const m=rd('ap'+'p.js').match(/APP_VER='(\d+\.\d+\.\d+)'/);if(m&&m[1]!==V)bad.push('APP_VER '+m[1]+' ≠ version.json '+V)}catch{}
 try{const m=rd('firestore.rules').match(/BLUE KHATA v(\d+\.\d+)/);if(m&&vj.rules&&m[1]!==String(vj.rules))bad.push('firestore.rules v'+m[1]+' ≠ version.json rules '+vj.rules)}catch{}
 return bad}
function manifest(){const bad=[];let m;try{m=JSON.parse(rd('pc/manifest.json'))}catch(e){return {n:0,bad:['pc/manifest.json parha nahi gaya: '+e.message]}}
 const F=m.files||{};for(const [f,h] of Object.entries(F)){const p=path.join(R,'pc',f);if(!fs.existsSync(p)){bad.push('pc/'+f+': manifest mein hai, file nahi');continue}
  if(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')!==h)bad.push('pc/'+f+': manifest ka hash purana (file badli, manifest nahi)')}
 for(const s of m.services||[])if(s.script&&!F[s.script])bad.push('pc/'+s.script+': service hai magar files mein nahi');
 return {n:Object.keys(F).length,bad}}

/* (d) '//' comment line ke BEECH: us ke baad ka code comment ban jata hai aur node --check chup rehta hai (CLAUDE.md: 5 dafa ho chuka).
   Sirf BADLI hui lines (git diff: jo abhi push nahi hui) dekhte hain: jo pehle CODE tha aur ab '//' ke baad hai = ❌ · sirf code jaisi likhai = ⚠️ dekh lo. */
function cutAt(line){let q='';for(let i=0;i<line.length-1;i++){const c=line[i];if(q){if(c==='\\'){i++;continue}if(c===q)q='';continue}if(c==='"'||c==="'"||c==='`'){q=c;continue}if(c==='/'&&line[i+1]==='*'){const e=line.indexOf('*/',i+2);if(e<0)return -1;i=e+1;continue}if(c==='/'&&line[i+1]==='/'&&line[i-1]!==':'&&line[i-1]!=='\\')return i}return -1}
const CODEY=/;\s*[A-Za-z_$][\w$.]*\s*(\(|=[^=]|\.[a-zA-Z_$]+\()|\)\s*[;{]\s*[A-Za-z_$]|\}\s*\)\s*;|=>\s*\{/;
async function midComment(){const G=['-C',R],F=['--','*.js','*.cjs','*.mjs'];const [mc,mb]=await sh('git',[...G,'merge-base','HEAD','origin/main']),base=mc===0&&mb.trim()?mb.trim():'HEAD';   /* sirf MERI tabdeeli: jo abhi push nahi hui + jo abhi likhi */
 let [code,o]=await sh('git',[...G,'diff',base,'--unified=0','--no-color',...F]);if(code!==0)[code,o]=await sh('git',[...G,'diff','HEAD','--unified=0','--no-color',...F]);
 if(code!==0)return {n:0,bad:[],warn:[],skip:'git diff na chala'};const bad=[],warn=[];let file='',ln=0,n=0,minus=[];
 const look=(t,where)=>{if(/^\s*(\*|\/\*)/.test(t))return;const whole=/^\s*\/\//.test(t),at=cutAt(t);if(at<0)return;const rest=t.slice(at+2);
  /* pakka: jo pehle CODE tha wo ab comment ke andar hai */
  for(const m of minus){const c=cutAt(m),oc=(c<0?m:m.slice(0,c)).trim();for(let i=0;i+22<=oc.length;i+=11)if(rest.includes(oc.slice(i,i+22))){bad.push(where+' — pehle ka code ab comment mein: "'+oc.slice(i,i+44)+'…"');return}}
  if(!whole&&CODEY.test(rest))warn.push(where+' — "//'+rest.slice(0,60).replace(/\s+/g,' ')+'…"')};
 for(const l of o.split('\n')){if(l.startsWith('+++ ')){file=l.slice(6);continue}if(l.startsWith('--- '))continue;const h=l.match(/^@@ -\S+ \+(\d+)/);if(h){ln=+h[1]-1;minus=[];continue}
  if(l.startsWith('-')){minus.push(l.slice(1));continue}if(!l.startsWith('+'))continue;ln++;n++;look(l.slice(1),file+':'+ln)}
 /* bilkul nayi files (abhi git mein nahi) — sirf andaze wali jaanch */
 const [c2,o2]=await sh('git',[...G,'ls-files','--others','--exclude-standard',...F]);minus=[];
 if(c2===0)for(const f of o2.split('\n').filter(Boolean)){let t='';try{t=rd(f)}catch{continue}t.split('\n').forEach((x,i)=>{n++;look(x,f+':'+(i+1))})}
 return {n,bad,warn}}

/* =================== QADAM 2: asal app, naqli data =================== */
const T={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/json','.woff2':'font/woff2','.txt':'text/plain'};
const srv=http.createServer((q,r)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{u='/'}if(u.endsWith('/'))u+='index.html';const f=path.join(R,u);
 if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');r.setHeader('cache-control','no-store');r.end(fs.readFileSync(f))});
const ownerEmail=(()=>{try{return (rd('auth-controller.js').match(/OWNER_EMAILS\s*=\s*Object\.freeze\(\[\s*'([^']+)'/)||[])[1]||''}catch{return ''}})();
const FAKE={firestore:'fb-firestore.js',auth:'fb-auth.js',app:'fb-app.js',messaging:'fb-app.js'},BODY={};
/* cloud.js Firestore ka koi naya function maange jo naqli mein nahi = app load hi na ho. Yahan pakro: khali function de do + saaf warning. */
async function fakes(){const warn=[];for(const k of Object.keys(FAKE))BODY[k]=fs.readFileSync(J+FAKE[k],'utf8');
 try{const have=new Set(Object.keys(await import(pathToFileURL(J+'fb-firestore.js').href)));const want=new Set();
  for(const f of fs.readdirSync(R)){if(!/\.js$/.test(f))continue;for(const m of rd(f).matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]https:\/\/www\.gstatic\.com\/firebasejs\/[^'"]*firebase-firestore\.js['"]/g))for(const n of m[1].split(',')){const x=n.trim().split(/\s+as\s+/)[0].trim();if(x)want.add(x)}}
  const miss=[...want].filter(x=>!have.has(x));if(miss.length){warn.push('naqli Firestore mein yeh function nahi: '+miss.join(', ')+' — tools/jaal/fb-firestore.js mein banao (abhi khali function diya)');BODY.firestore+='\n'+miss.map(x=>'export const '+x+'=(...a)=>{console.warn("JAAL: naqli Firestore ka '+x+' khali hai")};').join('\n')}}catch(e){warn.push('naqli Firestore ki jaanch na ho saki: '+String(e.message).slice(0,120))}
 return warn}
const {seed}=require('./seed.cjs');
const SIZE={owner:{vp:{width:390,height:844},m:true,tag:'',ic:'👑'},staff:{vp:{width:390,height:844},m:true,tag:'-m',ic:'👦'},pc:{vp:{width:1366,height:768},m:false,tag:'-pc',ic:'🖥'}};

async function one(browser,port,S,who){const Z=SIZE[who],res={k:S.k,t:S.t,who,ok:false,why:[],errs:[],cons:[],ms:0,tiny:0,min:0,over:false,shot:''};const t0=Date.now();
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:Z.vp,deviceScaleFactor:1,isMobile:Z.m,hasTouch:Z.m,locale:'en-PK',timezoneId:'Asia/Karachi'});
 try{
  await ctx.route('**/*',rt=>{const u=rt.request().url();if(u.startsWith('http://localhost:'+port+'/'))return rt.continue();
   const m=u.match(/gstatic\.com\/firebasejs\/[^/]+\/firebase-([a-z]+)\.js/);
   if(m&&BODY[m[1]])return rt.fulfill({status:200,headers:{'content-type':'text/javascript','access-control-allow-origin':'*'},body:BODY[m[1]]});
   return rt.abort()});
  const W=who==='staff'?{role:'staff',uid:'jaal-staff'}:{role:'owner',uid:'jaal-owner',email:ownerEmail};
  await ctx.addInitScript(a=>{
   /* pakki ghari: Date FIXED se shuru ho kar aam raftar se chalti hai */
   const D=Date,off=a.fixed-D.now();function JD(...x){if(!new.target)return new D(D.now()+off).toString();return x.length?new D(...x):new D(D.now()+off)}
   JD.prototype=D.prototype;JD.now=()=>D.now()+off;JD.parse=D.parse;JD.UTC=D.UTC;window.Date=JD;
   window.__JAAL_SEED=a.seed;window.__JAAL_WHO=a.who},{seed:seed(FIXED,{uid:W.uid}),who:W,fixed:FIXED});
  const p=await ctx.newPage();
  p.on('pageerror',e=>res.errs.push(String(e&&e.message||e).slice(0,400)));
  p.on('console',m=>{const ty=m.type();if(ty!=='error'&&ty!=='warning')return;const x=m.text().slice(0,400);if(QUIET.test(x))return;res.cons.push(ty[0]+': '+x)});
  p.on('dialog',d=>d.accept().catch(()=>{}));
  await p.goto('http://localhost:'+port+'/index.html',{waitUntil:'domcontentloaded'});
  let up=false;for(let i=0;i<100&&!up;i++){up=await p.evaluate(()=>{const m=document.querySelector('main'),l=document.getElementById('login');return !!m&&!m.hidden&&(!l||l.hidden)&&/synced|saved|cached/i.test(document.getElementById('syncStatus')?.textContent||'')}).catch(()=>false);if(!up)await p.waitForTimeout(150)}
  if(!up){res.why.push('app khuli hi nahi (login / data nahi aaya)')}
  else{
   await p.waitForTimeout(1900);await quiet(p);
   const before=await p.evaluate(()=>({t:document.getElementById('title')?.textContent||'',d:document.querySelectorAll('dialog[open]').length,h:(document.querySelector('main')?.innerText||'').length}));
   if(S.nav){const st=await p.evaluate(id=>{const e=document.getElementById(id);if(!e)return 'none';if(e.hidden)return 'hidden';e.click();return 'ok'},S.nav);if(st==='none')res.why.push('☰ ka button #'+S.nav+' nahi mila');if(st==='hidden')res.skip=true}
   else if(S.go){try{await S.go(p)}catch(e){const m=String(e.message||e);if(/JAAL: button nahi mila #\w+Nav\b/.test(m)&&who!=='owner')res.skip=true;else res.why.push((m.match(/JAAL: [^\n]*/)||[m.split('\n')[0]])[0].slice(0,160))}}
   if(!res.skip){
    await p.waitForTimeout(S.wait||1800);
    if(DBG){try{console.log('DEBUG',S.k,who,JSON.stringify(await p.evaluate(DBG)))}catch(e){console.log('DEBUG ghalti',String(e.message).slice(0,300))}}
    const st=await p.evaluate(vpw=>{const dl=[...document.querySelectorAll('dialog[open]')].pop(),m=document.querySelector('main');const root=dl||m;
     const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1,vh=innerHeight,vw=innerWidth;let tiny=0,min=99;const seen=new Set();
     const tw=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){const s=n.nodeValue.trim();if(s.length<2)continue;const e=n.parentElement;if(!e||seen.has(e))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>vh||r.right<0||r.left>vw)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;seen.add(e);const px=parseFloat(cs.fontSize)*z;if(px<min)min=px;if(px<10.6)tiny++}
     const y=scrollY;scrollTo(300,y);const sx=scrollX;scrollTo(0,y);
     let dOver=false;if(dl){const b=dl.getBoundingClientRect();dOver=b.right>vw+2||b.left<-2}
     /* kata hua hissa: koi cheez daayein kinare se bahar (apne side-scroll / overflow wale dabbe ke andar ki cheezein nahi ginte) */
     const de=document.documentElement,hr=de.getBoundingClientRect().right,lim=(hr>0?Math.min(hr,vw):vw)+8,cut=[];
     const wide=vw>vpw+2||de.scrollWidth>de.clientWidth+2;   /* phone: chaura page = poori screen chhoti ho jati hai (innerWidth barh jata hai) */
     const tag=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.classList[0]?'.'+e.classList[0]:''));
     const walk=(e,d)=>{if(cut.length>2||d>60)return;for(const c of e.children){const cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed')continue;const r=c.getBoundingClientRect();
       if(r.width&&r.height&&r.left<lim-12&&r.right>lim&&r.bottom>0&&r.top<vh){cut.push(tag(c)+' ('+Math.round(r.right-lim+8)+'px bahar)');continue}
       if(/auto|scroll|hidden|clip/.test(cs.overflowX))continue;walk(c,d+1)}};
     if(root){const rr=root.getBoundingClientRect();if(rr.width&&rr.right>lim&&!dl)cut.push(tag(root)+' ('+Math.round(rr.right-lim+8)+'px bahar)');else walk(root,0)}
     return {t:document.getElementById('title')?.textContent||'',d:document.querySelectorAll('dialog[open]').length,txt:(root?.innerText||'').replace(/\s+/g,' ').trim(),mh:(m?.innerText||'').length,tiny,min:min===99?0:+min.toFixed(1),over:sx>2||dOver||wide,cut,dlg:!!dl}},Z.vp.width);
    res.tiny=st.tiny;res.min=st.min;res.over=st.over;res.title=st.t;res.dlg=st.dlg;
    if(st.over)res.why.push('screen chauri ho gayi / side par khisakti hai');
    if(st.cut&&st.cut.length)res.why.push('screen se bahar nikla: '+st.cut.join(', '));
    if(st.txt.length<12)res.why.push('screen khali hai');
    if(S.nav&&st.t===before.t&&st.d===before.d&&Math.abs(st.mh-before.h)<8)res.why.push('button dabane par kuch nahi khula');
    if(S.want){const hit=S.want instanceof RegExp?S.want.test(st.txt):await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},S.want);if(!hit)res.why.push('nazar nahi aaya: '+String(S.want))}
    await quiet(p);res.shot=S.k+Z.tag+'.png';await p.screenshot({path:path.join(OUT,res.shot)}).catch(()=>{res.shot=''});
    /* v2.596.0: neeche tak khisko — aakhri line neeche chipki patti (Save / Post) ke peeche to nahi; aur waqt / version / Device wali patti screen par nahi (woh ⋮ > App mein hai) */
    if(!st.dlg){await p.evaluate(()=>scrollTo(0,1e7)).catch(()=>{});await p.waitForTimeout(350);
     const q=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'},vh=innerHeight,vw=innerWidth,m=document.querySelector('main'),out={strip:[...document.querySelectorAll('main .storage, #whoLine')].some(vis),hid:'',by:0};
      const stuck=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement)if(getComputedStyle(x).position==='fixed')return x;return null};
      let last=null,lb=-1;const tw=document.createTreeWalker(m||document.body,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){if(n.nodeValue.trim().length<2)continue;const e=n.parentElement;if(!e||stuck(e))continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).visibility==='hidden'||(e.checkVisibility&&!e.checkVisibility()))continue;if(r.bottom>lb){lb=r.bottom;last=e}}
      if(last){const over=lb-vh;let top=vh;for(const x of [vw*.2,vw*.5,vw*.8]){const e=document.elementFromPoint(x,vh-6),f=e&&stuck(e);if(f){const r=f.getBoundingClientRect();if(r.width>vw*.6&&r.height<vh*.5)top=Math.min(top,r.top)}}if(lb>top+3){out.hid=(last.textContent||'').trim().slice(0,40);out.by=Math.round(lb-top)}}
      return out}).catch(()=>null);
     if(q&&q.strip)res.why.push('waqt / version / Device ki patti screen ke neeche nazar aa rahi hai');
     if(q&&q.hid)res.why.push('aakhri line neeche ki patti ke peeche chhupi ('+q.by+'px): '+q.hid)}
   }}
  const bad=res.cons.filter(x=>BAD.test(x));
  if(res.errs.length)res.why.push('JS ghalti: '+res.errs[0]);
  if(bad.length)res.why.push('console: '+bad[0]);
  res.ok=!res.why.length;
 }catch(e){res.why.push('jaal ki ghalti: '+String(e&&e.message||e).split('\n')[0].slice(0,200))}
 finally{await ctx.close().catch(()=>{})}
 res.ms=Date.now()-t0;return res}

(async()=>{fs.mkdirSync(OUT,{recursive:true});let bad=0;const lines=[];const say=x=>{console.log(x);lines.push(x)};
 /* ---- qadam 1 ---- */
 if(!ONLY){const s=await syntax(),v=versions(),m=manifest();
  say((s.bad.length?'❌':'✅')+' 📄 Syntax: '+s.n+' files'+(s.bad.length?'   <- '+s.bad.slice(0,5).join(' · '):''));
  say((v.length?'❌':'✅')+' 📄 Version ek jaisa'+(v.length?'   <- '+v.slice(0,5).join(' · '):''));
  say((m.bad.length?'❌':'✅')+' 📄 PC manifest: '+m.n+' files'+(m.bad.length?'   <- '+m.bad.slice(0,6).join(' · '):''));
  const c=await midComment();
  say((c.bad.length?'❌':'✅')+' 📄 Comment line ke beech nahi: '+c.n+' nayi lines'+(c.skip?' ('+c.skip+')':'')+(c.bad.length?'   <- '+c.bad.slice(0,4).join(' · ')+'  (comment ko line ke aakhir / alag line par le jao)':''));
  for(const w of c.warn.slice(0,4))say('⚠️  dekh lo — comment ke baad code jaisi likhai: '+w);
  bad+=(s.bad.length?1:0)+(v.length?1:0)+(m.bad.length?1:0)+(c.bad.length?1:0)}
 if(arg('static')){console.log('\n🛡 JAAL (sirf kaghaz): '+(bad?bad+' kharab — PUSH MAT KARO':'sab theek'));process.exit(bad?1:0)}
 /* ---- qadam 2 ---- */
 let chromium;try{({chromium}=require('playwright'))}catch(e){console.error('🛡 JAAL nahi chal saka: playwright nahi mila ('+String(e.message).split('\n')[0]+')');process.exit(2)}
 for(const w of await fakes())say('⚠️  '+w);
 await new Promise(r=>srv.listen(0,r));const port=srv.address().port;let browser;
 try{browser=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})}catch(e){console.error('🛡 JAAL nahi chal saka: Chrome nahi khula ('+String(e.message).split('\n')[0]+')');process.exit(2)}
 const jobs=[];for(const who of (WHO==='all'||WHO==='both'?['owner','staff','pc']:[WHO])){if(!SIZE[who]){console.error('--who owner | staff | pc');process.exit(2)}
  for(const S of SCREENS){if(ONLY&&!ONLY.includes(S.k))continue;if(S.who&&S.who!==who&&!(who==='pc'&&S.who==='owner'))continue;if(who==='pc'&&!S.pc)continue;jobs.push([S,who])}}
 const out=new Array(jobs.length);let i=0;
 await Promise.all(Array.from({length:PAR},async()=>{while(i<jobs.length){const n=i++,[S,who]=jobs[n];let r=await one(browser,port,S,who);if(!r.ok&&!r.skip){const r2=await one(browser,port,S,who);r2.retry=1;r2.first=r.why;r=r2}out[n]=r}}));
 await browser.close();srv.close();
 let skip=0,ran=0,boot=0;for(const r of out){if(r.skip){skip++;continue}ran++;if(!r.ok)bad++;if(/app khuli hi nahi/.test(r.why.join(' ')))boot++;
  say((r.ok?'✅':'❌')+' '+SIZE[r.who].ic+' '+r.t.padEnd(26)+String((r.ms/1000).toFixed(1)).padStart(5)+'s  bareek '+String(r.tiny).padStart(3)+(r.ok?(r.retry?'   (doosri dafa theek — pehli dafa: '+r.first.join(' · ').slice(0,90)+')':''):'   <- '+r.why.join(' · ')))}
 fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(out,null,1));
 fs.writeFileSync(path.join(OUT,'sheet.html'),'<!doctype html><meta charset="utf-8"><title>Jaal</title><body style="margin:0;background:#1b1f27;font:14px system-ui,sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;padding:10px">'+out.filter(r=>r.shot).map(r=>'<div><div style="padding:4px 6px;background:'+(r.ok?'#17633c':'#a02323')+'">'+SIZE[r.who].ic+' '+r.t+' · bareek '+r.tiny+(r.ok?'':' ❌ '+r.why.join(' · ').replace(/</g,'&lt;'))+'</div><img loading="lazy" src="'+r.shot+'" style="width:100%;display:block"></div>').join('')+'</div></body>');
 if(ran&&boot===ran){console.error('\n🛡 JAAL nahi chal saka: app kisi bhi screen par khuli hi nahi — naqli Firebase (tools/jaal/fb-*.js) ya boot dekho');process.exit(2)}
 console.log('\n🛡 JAAL: '+(lines.filter(l=>l.startsWith('✅')).length)+' theek · '+bad+' kharab'+(skip?' · '+skip+' chhupi (is login ko nahi dikhti)':'')+(bad?'   — PUSH MAT KARO':'')+'\n   tasveerein: '+path.join(OUT,'sheet.html'));
 process.exit(bad?1:0)})().catch(e=>{console.error('🛡 JAAL nahi chal saka:',e);process.exit(2)});
