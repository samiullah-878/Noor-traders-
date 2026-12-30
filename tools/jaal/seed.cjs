/* 🛡 JAAL — NAQLI data (sab naam / number / raqam farzi). Asal dukan ka koi data yahan KABHI nahi (repo PUBLIC).
   seed(now) -> {'businesses/noor-traders/<collection>/<id>': data}. {__ts: ms} = Firestore waqt, {__bytes: base64} = Bytes. */
const B='businesses/noor-traders/';
const pad=n=>String(n).padStart(2,'0');
const dayOf=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
module.exports.dayOf=dayOf;
module.exports.seed=function seed(now,opt){opt=opt||{};const S={},put=(c,id,d)=>{S[B+c+'/'+id]=d};
 const DAY=864e5,today=dayOf(now),dago=n=>dayOf(now-n*DAY),UID=opt.uid||'jaal-owner';
 const st=(at)=>({by:UID,updatedBy:UID,createdAt:at,updatedAt:at,rev:1});

 /* ---------- KHATE (blueKhata: party) ---------- */
 const P=[
  ['p-c1','Ahmed Kiryana Store','Customer','0300-1112233',2500000,1],['p-c2','Bilal General Store','Customer','0301-2223344',0,0],['p-c3','Chaudhry Traders','Customer','0302-3334455',1250000,1],
  ['p-c4','Danish Super Store','Customer','',450000,0],['p-c5','Ehsan Bakers','Customer','0304-5556677',0,0],['p-c6','Farooq Kiryana','Customer','0305-6667788',890000,1],
  ['p-c7','Ghulam Rasool Store','Customer','0306-7778899',0,0],['p-c8','Hamza Mart','Customer','0307-8889900',325000,0],['p-c9','Imran Cash and Carry Wholesale Dealer Main Bazaar','Customer','0308-9990011',7800000,0],
  ['p-c10','Javed Karyana','Customer','',0,0],['p-c11','Kashif Store','Customer','0310-1212121',150000,1],['p-c12','Liaqat Traders','Customer','0311-2323232',0,0],
  ['p-s1','Madina Oil Mills','Supplier','0312-3434343',-9500000,0],['p-s2','National Foods Distributor','Supplier','0313-4545454',-2100000,0],['p-s3','Punjab Ghee Agency','Supplier','',-560000,0],
  ['p-s4','Qureshi Rice Dealer','Supplier','0315-6767676',0,0],['p-s5','Rafiq Sugar Agency','Supplier','0316-7878787',-13400000,0],['p-s6','Sultan Masala House','Supplier','0317-8989898',-75000,0]];
 P.forEach(([id,name,category,phone,opening,dasti],i)=>put('blueKhata',id,{id,type:'party',name,phone,category,dasti:!!dasti,opening,asOf:dago(60),...st(now-(70-i)*DAY)}));
 /* bank · kharcha · mulazim · card */
 put('blueKhata','p-b1',{id:'p-b1',type:'party',name:'HBL Namoona Bank',phone:'',category:'',dasti:false,opening:35000000,asOf:dago(60),bank:true,...st(now-80*DAY)});
 put('blueKhata','p-k1',{id:'p-k1',type:'party',name:'Bijli ka bill',phone:'',category:'Customer',dasti:false,opening:0,asOf:dago(60),kharcha:true,posSync:true,...st(now-50*DAY)});
 put('blueKhata','p-k2',{id:'p-k2',type:'party',name:'Chai pani',phone:'',category:'Customer',dasti:false,opening:0,asOf:dago(60),kharcha:true,posSync:true,...st(now-49*DAY)});
 put('blueKhata','p-m1',{id:'p-m1',type:'party',name:'Namoona Larka Ek',phone:'0320-0000001',category:'Customer',dasti:false,opening:5000000,asOf:dago(30),hzc:1,...st(now-30*DAY)});

 /* ---------- ENTRIES ---------- */
 let n=0;const E=(partyId,kind,rs,ago,note,x)=>{const at=now-ago*DAY-(n%9)*3600e3-(n*7%50)*60e3;const id='e-'+(++n);const pc={collection:'CRV',payment:'CPV',credit:'SJV',borrow:'PJV'}[kind]||'JV';put('blueKhata',id,{id,type:'entry',partyId,kind,amount:Math.round(rs*100),date:dayOf(at),note:note||'',posCode:pc+'-'+(4000+n),...st(at),...(x||{})})};
 const cust=P.filter(p=>p[2]==='Customer').map(p=>p[0]),sup=P.filter(p=>p[2]==='Supplier').map(p=>p[0]);
 /* aaj: wasooli, akhrajat, udhaar */
 cust.slice(0,8).forEach((id,i)=>E(id,'collection',5000+i*2750,0,i%2?'cash wasooli':'bill ki raqam',i===1?{vn:4}:i===2?{vn:-1}:undefined));   /* 🎤 vn: awaz 4 s · awaz nahi */
 E('p-k1','payment',18500,0,'November ka bill');E('p-k2','payment',650,0,'chai');E('p-s1','payment',250000,0,'ghee ki payment');E('p-s2','payment',60000,0,'');
 cust.slice(2,7).forEach((id,i)=>E(id,'credit',12000+i*4300,0,'saman diya bill '+(1200+i)));
 E('p-c2','collection',40000,0,'bank mein aaye',{dailyIncluded:false});
 /* pichhle 40 din */
 for(let d=1;d<=40;d++){E(cust[d%cust.length],'credit',8000+d*650,d,'saman diya');if(d%2)E(cust[(d+3)%cust.length],'collection',6000+d*410,d,'wasooli');if(d%5===0)E(sup[d%sup.length],'borrow',90000+d*1500,d,'saman liya');if(d%6===0)E(sup[(d+1)%sup.length],'payment',70000+d*900,d,'payment di');if(d%7===0)E('p-k2','payment',400+d*10,d,'chai pani')}
 /* ek khata lamba (khata screen ka test) */
 for(let d=1;d<=30;d++){E('p-c1','credit',15000+d*500,d,'bill '+(2000+d));if(d%3===0)E('p-c1','collection',30000+d*200,d,'wasooli')}
 /* daily closing (kal ka change) + reminder */
 put('blueKhata','closing-'+dago(1),{id:'closing-'+dago(1),type:'closing',date:dago(1),change:1500000,cash:0,...st(now-DAY)});
 put('blueKhata','rem-1',{id:'rem-1',type:'reminder',partyId:'p-c1',date:today,note:'Ahmed se paisa lena hai',done:false,...st(now-2*DAY)});
 /* POS purchase bill (PC sync.js ki shakal) — aaj 3, kal 2 */
 [['pos-9001','p-s1',486500,0,2],['pos-9002','p-s2',128750,0,1],['pos-9003','p-s5',912000,0,1],['pos-9004','p-s3',64200,1,2],['pos-9005','p-s6',23800,1,2]].forEach(([id,pid,rs,ago,ps],i)=>{const at=now-ago*DAY-(i+1)*1800e3;
  put('blueKhata',id,{id,type:'entry',partyId:pid,kind:'borrow',amount:rs*100,date:dayOf(at),note:'POS Purchase 0000'+id.slice(4),purchase:true,posStatus:ps,by:'pos-sync',updatedBy:'pos-sync',createdAt:at,updatedAt:at,rev:1})});

 /* 💵 cash purchase (v2.571.0): purani (25 Dec se pehle) bina jor — aik pakka bill · do bill · koi bill nahi; aaj ki — bill se 2% kam (khud juregi) · bina bill (phir bhi khate mein gini) */
 [['pos-9011','p-s4',150000,6],['pos-9012','p-s6',50000,5],['pos-9013','p-s6',49800,4]].forEach(([id,pid,rs,ago])=>{const at=now-ago*DAY;put('blueKhata',id,{id,type:'entry',partyId:pid,kind:'borrow',amount:rs*100,date:dayOf(at),note:'POS Purchase 0000'+id.slice(4),purchase:true,posStatus:1,by:'pos-sync',updatedBy:'pos-sync',createdAt:at,updatedAt:at,rev:1})});
 [['cp-1','p-s4',147000,7],['cp-2','p-s6',49000,5],['cp-3','p-s2',33000,8],['cp-4','p-s5',893760,0],['cp-5','p-s2',31000,0]].forEach(([id,pid,rs,ago],i)=>{const at=now-ago*DAY-(i+1)*600e3;put('blueKhata',id,{id,type:'entry',partyId:pid,kind:'purchaseCash',purchase:true,amount:rs*100,date:dayOf(at),note:i%2?'':'maal',...st(at)})});

 /* v2.591.0: aaj bank khate ki 2 payment (Daily ki tarteeb: kharcha → bank → purchase bill) */
 [['bk-d1',85000,1],['bk-d2',40000,4]].forEach(([id,rs,h])=>{const at=now-h*3600e3-240e3;put('blueKhata',id,{id,type:'entry',partyId:'p-b1',kind:'payment',amount:rs*100,date:today,note:'bank mein jama',posCode:'CPV-46'+h,...st(at)})});
 {const at=now-5*3600e3;put('blueKhata','bk-d3',{id:'bk-d3',type:'entry',partyId:'p-b1',kind:'payment',dailyIncluded:false,amount:2350000,date:today,note:'galle se nahi',...st(at)})}   /* 📒 Sirf khata: bank */
 /* v2.589.0: cp-5 (aaj) par samaan + bill ki farzi tasveer (tools/jaal/pics.json) + 🤖 bill pehle se parha hua (billAi, bill-pre.js) */
 {const PX=require('./pics.json'),e=S[B+'blueKhata/cp-5'];e.pn={photos:0,goodsPhotos:1,billPhotos:1};put('entryPhotos','cp-5',{goodsPhotos:[PX.goods],billPhotos:[PX.bill],by:UID,at:now-3600e3});
  const ln=(name,itemId,ctn,rate,total,y)=>({name,roman:'',itemId,qty:0,size:0,mr:0,y,sn:0,page:1,ctn,pcs:0,rate,free:0,gross:0,net:0,total,unsure:false});
  put('billAi','cp-5',{d:today,st:'ok',t:1,at:now-3500e3,by:'jaal-staff',n:5,j:JSON.stringify({supplier:'Namoona Foods',date:today,total:31000,ctnTotal:25,pcsTotal:0,xtra:[],qtyLabel:'Ctn',rateLabel:'',amtLabel:'Raqam',lines:[ln('National Salt 800 Large','115',10,1040,10400,259),ln('Shan Biryani 50','116',1,9100,9100,342),ln('National Salt 800 Medium','115',5,1040,5200,419),ln('Tuc Biscuit','119',8,657.5,5260,505),ln('Zxqv Namaloom Cheez','',1,1040,1040,586)]})})}

 /* ---------- STOCK (posStock: PC sync-stock ki shakal) ---------- */
 const nm=['Mujahid Tea 950gm','Mujahid Chai 190gm','Mujeeb Ghee Pouch 1kg','Lux Soap Rose 150gm','Surf Excel 1kg','Rafhan Corn Oil 5L','Dalda Banaspati 5kg','Sufi Cooking Oil 1L','Capri Jumbo 3in1','Tapal Danedar 900gm','Lipton Yellow 430gm','Sensodyne 100gm','Colgate 150gm','Sunsilk 360ml','Dettol Soap 115gm','National Salt 800gm','Shan Biryani 50gm','Rio Biscuit HR','Prince Biscuit','Tuc Biscuit','Cheeni Khuli','Daal Chana','Chawal Super Kernel','Atta Chakki 10kg','Surkh Mirch Pisi'];
 const cost=[512.81,140,118,45,310,2350,2180,455,70,1180,640,212,175,610,98,52,68,33,22,30,148,265,310,1180,620];
 const PK=[16,24,12,48,12,4,1,12,72,24,24,72,72,12,144,20,144,24,24,24,1,1,1,1,1],ST=[140,-4,120,55,12,8,40,-2,300,18,24,9,60,14,75,33,110,48,20,64,850,420,600,35,90];
 const its=nm.map((x,i)=>({id:100+i,name:x,code:String(8960000000000+i*137),stock:ST[i],pack:PK[i],ctn:Math.floor(ST[i]/PK[i]),pcs:ST[i]%PK[i],cName:PK[i]>1?'CTN':'',uName:i>=20?'KG':'PCS',rate:Math.round(cost[i]*1.07),rate2:Math.round(cost[i]*1.12),wrate:Math.round(cost[i]*1.03),ws:Math.round(cost[i]*1.045),prate:cost[i]}));
 const BN={1:'NOOR TRADERS',2:'Godam 1',3:'Godam 2'};
 for(const b of [1,2,3]){put('posStock','b'+b,{branch:b,name:BN[b],order:0,items:its.map(x=>({...x,stock:b===1?x.stock:b===2&&x.id===101?96:Math.round(x.stock*b*.7)}))});put('posStock','m'+b,{meta:true,branch:b,name:BN[b],totalPcs:4210*b,syncedAt:now-2*60000})}
 put('posStock','_live',{live:true,checkedAt:now-60000});
 put('stockCount','_auto',{on:true});put('stockCount','_round',{round:today});
 its.slice(0,5).forEach((x,i)=>{const T=[137,-4,121,55,12][i],at=now-3*3600e3;put('stockCount','c-1-'+x.id,{round:today,total:T,ctn:Math.floor(T/x.pack),pcs:T%x.pack,sys:x.stock,sysPos:x.stock,sysPosAt:at,at,byName:'Namoona Larka',history:[{at,ctn:Math.floor(T/x.pack),pcs:T%x.pack,total:T,sys:x.stock,n:'Namoona Larka'}]})});
 put('blueAccess','urduNames',{});
 /* ⛔ band items: _hidden (app) + _bandDone (PC post-farq v22) */
 put('stockCount','_hidden',{items:{'900':true,'901':true,'124':true},who:{'900':{n:'Namoona Larka',at:now-26*3600e3,on:1},'902':{n:'Malik',at:now-3600e3,on:0},'903':{n:'Namoona Larka',at:now-60000,on:0},'105':{n:'Malik',at:now-50*3600e3,on:0}},updatedAt:now});
 put('stockCount','_bandDone',{items:{'900':{at:now-26*3600e3,code:'8961111111111',name:'Namoona Shampoo Purana 200ml',bills:['148001']},'901':{at:0,note:'purana',name:'Namoona Kheer Mix 310g',code:'8962222222222'},'124':{at:0,note:'purana',name:'Surkh Mirch Pisi',code:''}},fail:{},on:{'902':{at:now-3600e3,pos:1,name:'Namoona Wipes 72pcs',code:'8963333333333',by:'Malik'}},updatedAt:now});

 /* ---------- AAJ KE POS BILL (posSales: PC pos-sales-dekho ki shakal) ---------- */
 const bills=[];let tot=0,cash=0;for(let i=0;i<28;i++){const tm=now-(28-i)*12*60000,t=Math.round((1800+i*731)%9400+350),cr=i%9===4?1:0,x=i===11?1:0,ps=i<22?2:1;if(!x){tot+=t;if(!cr)cash+=t}
  bills.push({id:150000+i,ct:tm+40000,no:'00'+(150000+i),t,c:cr?0:t,cr,x,p:cr?'Chaudhry Traders':'Counter Sale',n:2+i%6,tm,app:'',ps:x?3:ps,pt:ps===2?tm+90000:0,ft:tm,lt:tm+30000,pc:i%3?'COUNTER1':'COUNTER2',by:i%2?'ali':'umar'})}
 put('posSales',today,{day:today,at:now-30000,bills,pm:{q:40,w:120,e:150,f:0},sum:{amt:Math.round(tot*100),n:27,cx:1,cxRs:bills[11].t,fq:0,fqRs:0,ws:0,wsRs:0,wsCash:0,rt:0,rtRs:0,rtU:0,rtL:0,rtA:0,rtd:'[]',auto:true,g:tot,gc:cash,gu:tot-cash,un:tot-cash,fl:1,ca:Math.round(cash*100)}});

 /* bill ki items (posSaleLines): item 105 har teesre bill mein — bill 150003 mein 3 alag line (report mein EK qatar), 150009 mein 1 wapas */
 bills.forEach((b,i)=>{const x=its[5],o=its[(i%4)+1],L=[{i:o.id,n:o.name,q:1+i%3,r:200+i,g:1}];if(i%3===0)L.push({i:x.id,n:x.name,q:4+i%5,r:2600,g:1});if(i===3)L.push({i:x.id,n:x.name,q:1,r:2600,g:1},{i:x.id,n:x.name,q:1,r:2600,g:1});if(i===9)L.push({i:x.id,n:x.name,q:-1,r:2600,g:1});put('posSaleLines',String(b.id),{day:today,no:b.no,at:now,lines:L})});

 /* ---------- TRANSFER NOTES (posTransfers: PC transfer-dekho ki shakal) ---------- */
 [[501,2,1,0.5],[502,3,1,2],[503,2,1,5],[504,1,3,26],[505,2,1,30]].forEach(([tid,from,to,hrs],i)=>{const at=now-hrs*3600e3;put('posTransfers','T'+tid,{sig:'s'+tid,transferId:tid,transferNo:'TN-00'+tid,from,to,at,day:new Date(at).toISOString().slice(0,10),createdOn:at,app:i%2===0,note:i===3?'wapsi':'',
  lines:its.slice(i*3,i*3+4).map((x,j)=>({itemId:String(x.id),name:x.name,qty:x.pack>1?x.pack*(j+1):5*(j+1),pack:x.pack,rate:x.prate})),syncedAt:now-60000})});
 put('blueAccess','ptSt',{at:now-60000,v:'1.4',ok:now-60000});
 /* ---------- RACK BHARO (posStats/rack: PC rack-bharo ki shakal · stockConfig: malik ka qaida + packet items) — id 101 dukan mein khatam ---------- */
 {const w=now-20*3600e3,g=i=>i===1?96:Math.round(ST[i]*1.4),R=(i,sold,x)=>({i:its[i].id,n:its[i].name,pk:PK[i],g:2,gs:g(i),ss:Math.max(0,ST[i]),w,s:sold,m:PK[i],fc:1,...(x||{})});
 put('posStats','rack',{at:now-60000,z:'[]',j:JSON.stringify([R(1,60,{k:1}),R(3,110),R(4,30),R(9,30),R(12,90),R(15,45),R(16,160),R(17,50),R(18,60),R(5,9)]),pj:JSON.stringify([{i:121,n:'Daal Chana',g:2,gs:588,ss:420,from:w,sold:{'0.5':14,'0.25':9}},{i:120,n:'Cheeni Khuli',g:2,gs:1190,ss:850,from:w,sold:{'5':8}}])});
 put('blueAccess','stockConfig',{rackPct:50,rackPk:{121:JSON.stringify({g:2,at:w,p:{'0.5':{n:10,a:12,b:16},'0.25':{n:6,a:8,b:12}}}),120:JSON.stringify({g:2,at:w,p:{'5':{n:6,a:8,b:10}}})}});}

 /* ---------- AAKHRI KHAREED (posStats/lastPur: PC reorder.js v1.3) ---------- */
 put('posStats','lastPur',{at:now-60000,n:its.length,j:JSON.stringify({p:['Madina Oil Mills','National Foods Distributor','Qureshi Rice Dealer'],m:Object.fromEntries(its.map((x,i)=>[x.id,[now-(i%9)*DAY,(x.pack>1?x.pack:10)*(5+i%6)+(i===4?7:0),x.prate,i%3]]).slice(0,-2))})});

 /* ---------- REMINDER (notes) ---------- */
 [['n-1','Ahmed Kiryana se 25,000 lena hai','p-c1','Ahmed Kiryana Store',0],['n-2','Madina Oil Mills ko cheque dena hai','p-s1','Madina Oil Mills',1],['n-3','Godam 2 ki chhat theek karwani hai','','',-1]].forEach(([id,text,partyId,partyName,d])=>put('notes',id,{id,kind:'note',text,partyId,partyName,remindDay:dayOf(now+d*DAY),remindTime:'',allDay:true,done:false,by:UID,byName:'Malik',createdAt:now-3*DAY,updatedBy:UID,updatedAt:now-3*DAY,nag:0}));

 /* ---------- HAZRI (hzDay: PC hz-card ki shakal — number NAHI) ---------- */
 put('hzDay',today,{d:today,at:now-60000,hb:['mubeen'],rows:[{c:1,n:'Namoona Larka Ek',r:'Counter',i:'09:02'},{c:2,n:'Namoona Larka Do',r:'Godam 1',i:'09:10',out:'Khana',ot:now-12*60000},{c:3,n:'Namoona Larka Teen',r:'Godam 2',i:'09:31',l:21},{c:4,n:'Namoona Larka Chaar',r:'Delivery'},{c:5,n:'Namoona Larka Paanch',r:'Counter',off:1},{c:6,n:'Namoona Larka Chhe',r:'Packing',i:'08:58',o:'18:05'}]});

 /* 💰 Tankhwah + larke ke khate ka calendar (hzMon: PC hz-card ki shakal) */
 put('hzMon',today.slice(0,7),{d:today,at:now-300000,j:JSON.stringify({days:31,cfg:{s:'09:00',e:'19:00'},r:{1:{n:'Namoona Larka Ek',d:'PPLPPPPPPPPPPHAHPPAPPPP--------',t:[]}}})});
 put('hzPay','1',{r:100000,k:500000,at:now,by:UID,p:{s1:{at:now-7*DAY,by:'Malik',ds:[today.slice(0,8)+'01',today.slice(0,8)+'02',today.slice(0,8)+'03'],hd:[],r:100000,n:3,ex:0,xm:today.slice(0,7),t:300000,cut:0,cash:0,tid:'t1',eid:'e1',kp:'k1',b0:0,b1:0}}});

 /* ---------- MULAZIM (login ka naqli record: jaal ka 👦 mulazim inhi se banta hai) ---------- */
 put('blueStaffSessions','jaal-staff',{credentialId:'jaal-key',at:now-DAY});
 put('blueStaffKeys','jaal-key',{active:true,loginEnabled:true,name:'Namoona Mulazim',staffId:'s-1',perms:process.env.JAAL_SCOPE?[process.env.JAAL_SCOPE]:['full','purchase','stock','sale'],scope:process.env.JAAL_SCOPE||'full',last:process.env.JAAL_SCOPE||'full',deny:[],allow:(process.env.JAAL_ALLOW||'').split(',').filter(Boolean)});
 put('blueStaff','s-1',{id:'s-1',name:'Namoona Mulazim',active:true,perms:['full','purchase','stock','sale'],deny:[],allow:(process.env.JAAL_ALLOW||'').split(',').filter(Boolean),createdAt:now-30*DAY});
 put('staffDevices','JAL-001',{staffId:'s-1',name:'Namoona Mulazim',by:'jaal-staff',at:now-20*DAY,seen:now-5*60000,ua:'Android 14 · Chrome',scope:'',cred:'',dn:'Counter ka phone',dp:[]});
 put('blueAccess','pcStatus',{host:'NAMOONA-PC',at:now-60000,services:[]});
 put('printPCs','counter1',{name:'COUNTER1',host:'DESKTOP-COUNTER1',printer:'Fax',printers:[{n:'Fax',h:'aaaaa1'},{n:'Microsoft XPS Document Writer',h:'aaaaa2'},{n:'NAMOONA TM-T88V Receipt',h:'aaaaa3'},{n:'Namoona Label',h:'aaaaa4'}],at:now-20000,ver:'1.43',width:42,tst:{at:now-120000,ok:1,pr:'NAMOONA TM-T88V Receipt'}});
 put('blueAccess','ntPr',{m:{counter1:'aaaaa3'},t:{}});

 /* ---------- 🏷 BARCODE LABEL WHATSAPP SE (label-wa) ---------- */
 put('blueAccess','hzCodes',{m:{'03001110001':1,'03001110002':2,'03001110003':3,'03001110004':4},nm:{'03001110001':'Namoona Larka Ek','03001110002':'Namoona Larka Do','03001110003':'Namoona Larka Teen','03001110004':'Hataya Hua'},x:{'03001110004':1},next:5});
 put('blueAccess','waParchi',{prFrom:['03001119991'],prTo:['03001119992']});
 put('blueAccess','lblWa',{on:true,off:['03001110002'],g:{'03001110001':2},at:now-DAY});
 put('blueAccess','lblWaSt',{at:now-60000,v:'1.2',rd:'ok',err:'',ai:2,gd:JSON.stringify([{b:2,n:'Godam 1'},{b:3,n:'Godam 2'}]),j:JSON.stringify([[now-55*60000,'Namoona Larka Ek','Transfer note 512 · Godam 1 se dukan',2,'tn'],[now-50*60000,'Namoona Larka Ek','Rafhan Corn Oil 5L',12,'pc'],[now-9*60000,'Namoona Larka Teen','Namoona Surkh Mirch Powder Bari Packing Special 200 Gram - 0.25',5,'ai']])});
 /* ---------- 👶 BACHON KE PHONE (farzi) — v2.577.0: ek bacha TikTok 30 min + Shorts ON (macro v14), doosra purane qaide par (macro v12) ---------- */
 {const t=Math.floor((now-60000)/1000),mn=(p,a,b)=>Array.from({length:b-a},(_,i)=>'14:'+pad(a+i)+'~'+p+',').join('');
 const al=',com.whatsapp,com.google.android.dialer,',bl=',com.zhiliaoapp.musically,com.facebook.katana,com.facebook.lite,com.facebook.orca,com.android.vending,com.android.settings,com.arlosoft.macrodroid,';
 const c={lim:'80',add:'0',addU:'0',stop:'0',wf:'0',wt:'0',pinH:'a'.repeat(64),allow:al,block:bl,upf:'0'};
 put('bachaCfg','NAMOONAAAA',{...c,nm:'Namoona Bacha',at:now-9*DAY,axv:'1',tkL:'30',fbL:'0',ytL:'20',tkX:'0',fbX:'0',ytX:'0',xU:'0',shO:'1',ixv:'1',igL:'30',igX:'0',igC:'1'});
 put('bachaCfg','NAMOONABBB',{...c,nm:'Namoona Doosra',at:now-8*DAY});
 put('bachaUse','u1',{k:'NAMOONAAAA',d:today,p:'v1|t='+(t-300)+'|u=38|c=80|b=71|mv=15|ug=ok15|tk=12|fb=0|yt=20|ig=6|'+mn('com.zhiliaoapp.musically',0,12)+mn('com.google.android.youtube',12,32)+mn('com.instagram.android',32,38)+'!T~com.google.android.youtube~14:33,!I~com.instagram.android~14:37,!J~com.instagram.android~14:38,'});
 put('bachaLive','NAMOONAAAA',{k:'NAMOONAAAA',p:'v2|t='+t+'|u=38|c=80|b=70|mv=15|ug=ok15|s=1|a=com.whatsapp|h=a1w0u1n1p0|tk=12|fb=0|yt=20|ig=6|iu=t:row_feed_photo_profile_name.row_feed_button_like.reels_tray_container|'});
 put('bachaLive','NAMOONABBB',{k:'NAMOONABBB',p:'v2|t='+t+'|u=0|c=80|b=84|mv=12|ug=|s=1|a=com.arlosoft.macrodroid|h=a1w0u0n0p1|'})}

 /* ---------- 📊 ITEM REPORT + 👦 LARKA SALE (posStats: PC item-report.js / irep-today.js / larka-stats.js ki shakal, sab farzi) — v2.609.0 ---------- */
 {const rnd=(()=>{let x=7;return()=>(x=(x*16807)%2147483647)/2147483647})(),d0=new Date(now),from=new Date(d0.getFullYear(),d0.getMonth()-2,1),days=[];for(let d=new Date(from);dayOf(+d)<=today;d.setDate(d.getDate()+1))days.push(dayOf(+d));
 const it=nm.map((n,i)=>{const rt=Math.round(cost[i]*1.07*100)/100,d=[];days.forEach((_,k)=>{if(rnd()<.72){const q=Math.max(1,Math.round(rnd()*(i%5===0?90:24))),o=[k,q,Math.round(q*rt)];if(rnd()<.2){const w=Math.max(1,Math.round(q/3));o.push(w,Math.round(w*rt*.98))}d.push(o)}});return{i:100+i,n,c:i===22?0:cost[i],pk:PK[i],d:i===17?d.filter(x=>x[0]<12):d}});   /* Rio Biscuit HR: 60+ din se nahi bika (phansa stock) */
 const NF={},nfm={};days.forEach((day,k)=>{const m=day.slice(0,7);NF[m]=NF[m]||{p:['Counter Sale','Ahmed Kiryana Store','whole sale'],b:[]};for(let z=0;z<9;z++){const t=Math.round(800+rnd()*9000),ws=z===8?1:0;NF[m].b.push([+day.slice(8),pad(10+z)+':'+pad(z*6),String(140000+k*9+z),ws?2:z%4===0?1:0,t*(ws?6:1),Math.round(t*(ws?6:1)*.94),ws,0])}});
 for(const m of Object.keys(NF)){nfm[m]=1;put('posStats','nafa-'+m+'-0',{j:JSON.stringify(NF[m]),at:now-20*60000})}
 const last=days.length-1,cut=(k)=>it.filter(x=>x.d.some(y=>y[0]===k)).map(x=>{const y=x.d.find(y=>y[0]===k),o={i:x.i,n:x.n,c:x.c,pk:x.pk,q:y[1],rs:y[2]};if(y[3]){o.wq=y[3];o.wrs=y[4]}return o});
 put('posStats','irep-0',{j:JSON.stringify(it),n:it.length,at:now-20*60000});
 put('posStats','irep-meta',{at:now-20*60000,from:days[0],to:days[last],dj:JSON.stringify(days),n:it.length,chunks:1,wsj:'["whole sale"]',ver:'1.7',comm:true,nj:JSON.stringify(nfm),bytes:9000});
 put('blueAccess','commission',{items:{103:{r:10,n:nm[3]},114:{r:5,n:nm[14]}}});{const rows=[];days.forEach((_,k)=>[1,2,3,0].forEach(m=>[103,114].forEach(i=>{if((k+m+i)%3)rows.push([k,m,i,1+(k*m+i)%5])})));put('posStats','irep-comm',{j:JSON.stringify({men:[[1,'Namoona Ek'],[2,'Namoona Do'],[3,'Namoona Teen']],ids:[103,114],rows}),at:now-20*60000})}
 put('posStats','irep-kal',{at:now-50*60000,day:days[last-1],n:20,j:JSON.stringify(cut(last-1)),cj:'',nb:''});
 put('posStats','irep-today',{at:now-6*60000,day:today,n:20,h:'x',j:JSON.stringify(cut(last)),cj:'',nb:JSON.stringify({p:NF[today.slice(0,7)].p,b:NF[today.slice(0,7)].b.filter(b=>b[0]===+today.slice(8))})});
 const dFrom=dago(13),SB={20:{P25:.25,P50:.5,P1:1},21:{P50:.5,P1:1}},shr={1:.7,2:.2,3:.1};
 for(const b of [1,2,3]){const L=it.filter((x,i)=>b===1||i%3!==b-2).map((x,i0)=>{const i=x.i-100,m={};for(const [k,q] of x.d){const v=Math.round(q*shr[b]);if(!v)continue;const day=days[k];for(const key of day>=dFrom?[day.slice(0,7),day]:[day.slice(0,7)]){const M=m[key]=m[key]||{pk:{},main:0,mainN:0,loose:0,looseN:0,bills:0};if(SB[i]){const ks=Object.keys(SB[i]);ks.forEach((c,z)=>{const n=Math.round(v/ks.length);if(!n)return;const P=M.pk[c]=M.pk[c]||{n:0,q:0,sc:0};P.n+=n;P.q=Math.round((P.q+n*SB[i][c])*1000)/1000})}else{M.main+=v;M.mainN++}M.bills++}}return{i:String(x.i),c:'',n:x.n,pk:x.pk,u:i>=20&&i<=24?'Kg':'Pcs',cu:'Ctn',mb:'',subs:SB[i]||{},st:{},m}});put('posStats','pkReport-'+b+'-0',{j:JSON.stringify(L),k:0,b,at:now-20*60000})}
 put('posStats','pkReport',{at:now-20*60000,from:days[0],to:today,months:'',branches:[1,2,3].map(b=>({id:b,name:['','NOOR TRADERS','Godam 1','Godam 2'][b],n:25,lines:900,chunks:1})),scanCol:'',how:'size',lines:2700,days:14,dayFrom:dFrom,reqAt:0,v:4});
 put('posStats','irep-sup',{at:now-20*60000,n:6,j:JSON.stringify({s:['Madina Oil Mills','National Foods Distributor','Punjab Ghee Agency','Qureshi Rice Dealer','Rafiq Sugar Agency','Sultan Masala House'].map((n,k)=>[n,it.filter((x,i)=>i%6===k&&i!==24).map(x=>[x.i,x.c||600,dago(3+k),4+k])])})});
 const men=[[1,'Namoona Ek'],[2,'Namoona Do'],[3,'Namoona Teen'],[4,'Namoona Ek + Namoona Do'],[5,'Default'],[6,'Bohat Lamba Naam Wala Namoona Larka'],[7,'Namoona Paanch']].map(([id,name])=>({id,name})),L=[],W=[],BN=[],WB=[],U=[],UW=[],BL=[],UB=[];
 days.forEach((day,k)=>{men.forEach((m,i)=>{if(rnd()<(i===4?.3:.8)){const n=8+Math.round(rnd()*30),t=Math.round(n*(1800+rnd()*3500));L.push([day,m.id,n,t]);if(rnd()<.15)W.push([day,m.id,1,Math.round(t*.4)]);
   if(k>last-20)for(let z=0;z<Math.min(4,n);z++)BL.push([String(150000+k*40+i*5+z),day,pad(10+z*2)+':'+pad(i*7),m.id,Math.round(900+rnd()*8000),z===3?1:0,z%2?'Counter Sale':'Ahmed Kiryana Store',0])}});BN.push([day,3,4200]);U.push([day,1,90+k%20,310000+k*900],[day,2,40+k%9,120000+k*300]);if(k%4===0){UW.push([day,1,2,60000]);WB.push([day,1,2000])}if(k>last-3)for(let z=0;z<6;z++)UB.push([String(160000+k*10+z),day,'1'+z+':20',1+z%2,1500+z*300,0,'Counter Sale',0])});
 BL.reverse();UB.reverse();
 put('posStats','larka',{at:now-4*60000,v:2,j:JSON.stringify({gd:1,larka:{men,days:L,bina:BN,wdays:W,wbina:WB},user:{men:[{id:1,name:'Administrator'},{id:2,name:'Counter Do'}],days:U,wdays:UW}})});
 put('posStats','larka-bills',{at:now-4*60000,v:2,j:JSON.stringify({larka:{from:dago(90),days:90,bills:BL},user:{from:dago(2),days:3,bills:UB}})});
 {const kd=days[last-1],m0=kd.slice(0,7),K=BL.map((b,i)=>({b,i})).filter(x=>x.b[1]===kd&&x.i>=12).slice(0,6);NF[m0].b.push(...K.map(({b})=>[+b[1].slice(8),b[2],b[0],0,b[4],Math.round(b[4]*(b[0]%2?.94:1.02)),0,0]));put('posStats','nafa-'+m0+'-0',{j:JSON.stringify(NF[m0]),at:now-20*60000});K.forEach(({b,i})=>put('posSaleLines',String(900000+i),{day:kd,no:b[0],at:now,lines:[{i:'106',n:nm[6],q:1,r:Math.round(b[4]*.6),g:1},{i:'103',n:nm[3],q:2,r:Math.round(b[4]*.2),g:1}]}))}   /* kal ke 6 bill dono jagah (larka-b + nafa): bill khol kar items, kuch ghaate wale */
 {const bk=d=>'larka-b-'+d.slice(0,7)+'-'+(+d.slice(8)<=10?1:+d.slice(8)<=20?2:3),G={},st=d=>d.slice(0,8)+(+d.slice(8)<=10?'01':+d.slice(8)<=20?'11':'21');BL.forEach((b,i)=>{(G[bk(b[1])]=G[bk(b[1])]||{from:st(b[1]),bills:[]}).bills.push([...b,i<12?150000+i:900000+i,1+i%2,...(i%5?[]:[b[4]+700])])});for(const day of days){(G[bk(day)]=G[bk(day)]||{from:st(day),bills:[]}).bills.push([String(170000+ +day.slice(8)),day,'09:05',0,1400,0,'Counter Sale',0,990000+ +day.slice(8),1])}
  for(const id of Object.keys(G))put('posStats',id,{at:now-4*60000,v:1,j:JSON.stringify(G[id])})}   /* 10-10 din ke bills (larka-stats v4) */
 put('blueAccess','supplyMen',{men:men.map(m=>({id:m.id,n:m.name})),at:now-60000})}
 return S};
