# INSAAN JAANCH - app ko aadmi ban kar chala kar jo mila

`insaan` agent (`.claude/agents/insaan.md`) yeh file parhta hai, aur jis chat ne kaam kiya wohi ise taaza karti hai. Kaam se pehle: apni screen ka hissa dekho, us ki kami saath hi theek ho sakti hai ya nahi. Theek ho jaye to line ke aage ✅ (version) likho, mitao mat; 60 se zyada ✅ ho jayein to purani hatao.
Nishan: 🔴 paisa / maal ghalat ya kaam ruk jata · 🟠 lamba raasta · 🟡 chhoti. ⏳ = malik ka faisla baqi. Yeh repo PUBLIC hai: asal naam, number, raqam yahan kabhi nahi (neeche sab naqli data).

## 1. Naqsha: kis cheez par kya ho sakta hai (28 Dec 2026, v2.601.0)
✅ hai · ✕ nahi · 🚫 malik ne khud mana kiya · 🖥 sirf POS mein. Nayi screen banao to us ki cheez yahan jodo; khali khana = push nahi.

| Cheez | badalna | hatana / cancel | wapas lana | dobara print | kis ne, pehle -> ab | kal jaisa dobara |
|---|---|---|---|---|---|---|
| Khate / Daily ki entry | ✅ malik · larka sirf aaj ki, print se pehle | ✅ | malik ✅ foran "↩ Wapas" patti · larka ✕ | ✅ | ✅ History | ✕ |
| Bank ka paisa (SMS wali entry) | malik ✅ (Wapas -> Khata badlo) | malik ✅ Wapas · Chhoro | ✅ Baqi / ⋮ Chhori hui | ✅ Dobara print | ✅ History | - |
| Haath ki sale, change | ✅ | ✅ | malik ✅ | ✅ | ✅ | - |
| ⇄ Transfer (khate se khata) | malik ✅ khate se · larka 📲 ijazat | malik ✅ · larka 📲 ijazat | malik ✅ (reminder saath) | ✅ | ✅ | ✕ |
| Larke ki purchase entry | ✅ | ✅ | malik ✅ | 🚫 larka | ✅ | - |
| POS purchase bill, khula | ✅ | ✕ 🖥 | - | 🚫 larka | sawal mein ✅ · History ✕ (P10) | ✕ |
| POS purchase bill, posted | malik ✅ "Unpost kar ke edit" | 🖥 | - | ✅ malik | ✅ | ✕ |
| Supplier ko maal wapas | ✕ | ✕ | ✕ | ✕ | ✕ | ✕ |
| Sale bill, un-posted | ✅ (Save ke baad 1 tap) | ✕ 🖥 | ✕ | ✅ (counter wale ki copy bhi) | ✅ bill ke andar | ✕ |
| Sale bill, posted | 🚫 (v2.95.0), wajah likhi | ✕ 🖥 | ✕ | ✅ | ✅ | ✕ |
| Gahak ka maal wapas | ✅ bill se "↩ Wapsi", usi rate par | ✕ | ✕ | - | ✅ | - |
| Transfer note (maal) | malik ✅ · larka ✕ (T2) | malik ✅ · larka ✕ · bante hue "Rok do" ✅ | ⋮ se cancel hue nazar + "Phir se" ✅ | malik ✅ · larka ⏳ | ✅ | ✅ "Phir se" |
| Likhi hui items ki list (v2.607.0) | - | ✅ ✕ Hatao | ✅ ↩ Wapas · "Hataye hue" | label ✅ | kab hataya ✅ · kis ne ✕ | - |
| Adhoora naya note / rack ki tadad | ✅ | ✅ | ✅ app band ho to bhi yaad | - | - | - |

## 2. Kamiyan
v2.604.0 (29 Dec): 44 theek (naqli data par tap kar ke dekhi, asal phone / PC / POS par malik ka pehla nateeja baqi). Khuli: D10 · P9 ⏳ · P10 (History) · T2 ⏳ · S10 ⏳ · larke ka note dobara print ⏳.
### Daily Sale + khata
- **D1 ✅ v2.604.0** Neeche wale khane mein aisa naam likho jis ka khata nahi ("usman sugar 7000") -> milte julte khate mein lag jata hai, Save hara, sawal nahi. `daily-naya.js` ka `near` bacha hua lafz nahi ginta. Ilaaj: raqam se pehle ka koi lafz khate ke naam mein na ho to "… hi hai?" ek tap + naya khata chip.
- **D4 ✅ v2.604.0** Din band = larka KOI KHATA KHOL bhi nahi sakta: din-band wali rok (`dayGuard` click, "Aaj ka din band hai") har submit button rokti hai, khate ki qatar bina type ka `<button>` hai. Ilaaj: sirf form ke andar wale submit.
- **D2 ✅ v2.604.0** Ghalti se hatayi entry wapas lana: Settings ke andar 5 tap; delete par "Save bheja gaya" likha aata hai; sawal mein khate ka naam nahi. Ilaaj: neeche "… hata di · ↩ Wapas" kuch second (`.dc-undo` namoona).
- **D3 ✅ v2.604.0** Deleted entries mein transfer ka hara "↩ Wapas layein" murda (wajah sirf `title` mein). Ilaaj: `trashRestoreOne`.
- **D5 ✅ v2.604.0** Khuli entry par Edit na ho to WAJAH nahi likhi; larke ko Daily se "📲 Malik se ijazat" nahi milta (khate mein hai); HBL jora par "HBL screen se ↩" wali line nahi.
- **D6 ✅ v2.604.0** App raat bhar khuli rahe to subah kal ka din khula rehta hai aur likhne wala khana gum, wajah nahi likhi. Din band par bhi khana chup-chaap gum.
- **D7 ✅ v2.604.0** Phone ka back Daily ke andar ek qadam nahi (khana, khuli entry, hissa); doosra back app se bahar.
- **D8 ✅ v2.604.0** Naya kharcha pehli dafa likho: "neeche se chunein" magar neeche kuch nahi jab tak "Paisa gaya" na dabao; khate ke naam mein note ke lafz bhi chale jate hain.
- **D9 ✅ v2.604.0** Khuli entry se us ka khata nahi khulta. **D10 🟡** larka taraf (aaya / gaya) nahi badal sakta. **D11 ✅ v2.604.0** "Sab print" ki line mein ab bhi "closing"; "hamza 5000 kal" aaj hi lagta.

### Purchase
- **P1 ✅ v2.604.0** POS bill ke card par do "✏️ Edit": ⋯ Aur wala Edit aur 🗑 Delete sirf KHATA badalte hain, POS nahi; koi warning nahi, larke ke paas bhi. (`billJaanch` raqam baad mein theek kar sakta hai; hatayi entry nahi.) Ilaaj: POS bill par ⋯ Aur se yeh dono hatao.
- **P2 ✅ v2.604.0** Adhoora kaghaz chhor kar wapas aao to usi entry ka button "5 items tayyar" kehta hai; dabao = pehle kiya kaam ur jata hai. Ilaaj: usi entry ka draft ho to wohi khule, "Adhoora bill · kholo".
- **P3 ✅ v2.604.0** Laal sawal ke andar "item badlo / khud likhoon / line hatao" nahi: ghalat item chuna to pehle "theek hai" kehna parta hai.
- **P4 ✅ v2.604.0** App khulte hi pehla POS bill edit mein nahi khulta (stock abhi aaya nahi, `ppOpenFromKhata` chup-chaap false).
- **P5 ✅ v2.604.0** Carton + piece wali sahi line par jhoota laal sawal (n = carton + piece jama). Us ka button dabao to bill ghalat.
- **P6 ✅ v2.604.0** Kaghaz ki khuli line mein PCS ki GINTI saamne nahi (rate hai, tadad "▾ Sab khane" mein).
- **P7 ✅ v2.604.0** Bilkul nayi item: sawal ke andar "➕ Naya item" nahi; ⋮ wala form khali khulta hai.
- **P8 ✅ v2.604.0** Posted bill theek karna: khirki "pehle Unpost" kehti hai magar button nahi (~9 tap).
- **P9 🟠 ⏳** Bill cancel aur supplier ko maal wapas: app mein nahi (POS mein likhna hai, malik se poochho).
- **P10 🟡** Edit ke sawal mein "KYA BADLA: pehle -> ab" ✅ v2.604.0; History mein POS bill ki items ka farq ab bhi nahi.
- **P11 ✅ v2.604.0** "Agla bill" Purchase list se aaye ko khali naya bill kholta hai. **P12 ✅ v2.604.0** back poori screen band karta hai. **P13 ✅ v2.604.0** larka, kal ka bill: ijazat chip card mein nahi. **P14 ✅ v2.604.0** PC par "▲ Chhupao" safed par safed. **P15 ✅ v2.604.0** supplier list mein kharcha / bank ke khate bhi; kaghaz ke ⋮ mein "Table / Lines / Card" kuch nahi karte.
- **P16 🟠** (29 Dec) Purchase ke khane mein likhte waqt kisi doosri entry ka data aaye to khana chhoot jata hai, aage ka hindsa gum ('325' ki jagah '32'). Purani screen par bhi. Ilaaj: khane mein ungli ho to list dobara mat banao, baad mein banao.
- **P17** ✅ (v2.606.0) Bill check: ghalat rate + foran 'Theek hai' · hataya item dohra · aakhri item hataya to jhoota 'bhej diya' · wohi bill 5 s mein dobara khola = do post · 10 guna hindsa laal nahi · 'Shak nahi mila' jab pichhla rate hi na mila ho.
- **P18** ✅ (v2.606.0) USB scanner chale aur cursor tadad / rate ke khane mein ho: khana purana dikhata tha, hisaab mein barcode ke hindse reh jate the (Purchase + Sale).
- **P19 🟡** Bill check ki band line par yeh nishan nahi ke is line mein haath se kuch badla hai (sirf khuli line mein). 'Aise hi rakho' button ▾ ke 27px paas hai. 5 s wala 'Rok do' Purchase list par nazar nahi aata (sirf bill screen par).
- **P20** ✅ (v2.610.0) Baqi list: post hue bill khule dikhte the · Unpost / 'Sirf check' / purane din ka khula bill gum · posted bill ki khirki ka 'Unpost kar ke edit' · posted bill par hara Post button · sust net par dabane se kuch nahi hota · back se poori screen band · andheri theme mein items kaale par kaale.
- **P21 🟡** Khate ki entry ka note badal diya jaye (bill number na rahe) to woh bill Baqi list mein nahi aata.

### Transfer note + Rack bharo
- **T1 ✅ v2.604.0** Do dafa note: PC der kare (45 s) to "dobara na banayein" likha hai magar button hara; rack mein back kar ke dobara aao to wohi items phir. Dono raaste = 2 note. Ilaaj: hukum jate hi "ban raha hai", jawab tak button band + "Rok do".
- **T2 🔴 ⏳** Larka apna ghalat note na badal sakta hai na malik ko bata sakta hai. Ilaaj: khule note mein "Ghalat hai" -> purana ijazat raasta (`ntIjAsk`).
- **T3 ✅ v2.604.0** Edit aadha fail (purana hat gaya, naya nahi bana) = form mite hue note par atka, lines gum. Ilaaj: `trEdit = null`, lines rahein.
- **T4 ✅ v2.604.0** Adhoora naya note aur rack ki likhi tadad app band / back par gum (Purchase aur Sale mein yaad hai). Ilaaj: `winKey` draft.
- **T5 ✅ v2.604.0** PC banate waqt jori hui item chup-chaap mit jati hai. Ilaaj: sirf bheji hui lines hatao.
- **T6 ✅ v2.604.0** Rack ki parchi printer se na nikle to app phir bhi "Patti printer par" kehti hai, larke ko dobara nahi milti. Dobara print ki ijazat bhi har raaste par ek jaisi nahi dekhi jati.
- **T7 ✅ v2.604.0** Cancel hua note kahin nahi milta, "phir se banao" / kal jaisa nahi. Ilaaj: khule note mein EK chip "Phir se banao".
- **T8 ✅ v2.604.0** Edit se note ki likhai mit jati hai, naya number, aaj ki tareekh; "kis ki jagah" nahi likha.
- **T9 ✅ v2.604.0** Note kis ne banaya: naam nahi (`byName: ''`). **T10 ✅ v2.604.0** note bante hi "TN … ban gaya" dabne wali nahi (label ke liye 4 tap).
- **T11 ✅ v2.604.0** "Sab items hatao" ⋮ mein der se aata; note ki likhai search mein nahi; Rack ⋮ se "Packet items chunein" gum (chaabi `rk.pset` dohri).
- Purane layout se gum: larke ka dobara print (ab `stock.trprint`, band) ⏳ malik se poochho.

### Nayi Sale + sale bills
- **S1 ✅ v2.604.0** Larka un-posted bill ka Edit kholte hi rate khud badal jate hain (1 carton ka bill 3,984 se 4,164, kuch chhua bhi nahi): `sale.js` `setStd` har line ko aaj ke rate par, carton ko pieces bana kar. Ilaaj: edit mein purani line ka rate wahi (app + PC sale-post).
- **S2 ✅ v2.604.0** Bill kis ne badla, pehle kitna tha: app mein kahin nahi (`saleEdits`, auditLog nahi). Ilaaj: khule bill mein "✏️ waqt · naam · pehle -> ab" + History.
- **S3 ✅ v2.604.0** Posted bill ghalat nikla: sirf "edit band", ab kya karein nahi likha.
- **S4 ✅ v2.604.0** Purane bill se wapsi ka chip nahi; haath ki minus line AAJ ka rate leti hai, usi bill ka nahi. Ilaaj: khule bill mein "↩ Wapsi" = us ki items, usi rate par.
- **S5 ✅ v2.604.0** Counter wale bill par 🖨 nahi; edit ke baad nayi parchi nahi. **S6 ✅ v2.604.0** ghalti (⚠) wala app bill: sab dobara likho. **S7 ✅ v2.604.0** Save ke foran baad us bill tak 5 tap.
- **S8 ✅ v2.604.0** Do gahak: adhoora bill rokne ki jagah nahi; beech mein purana bill edit karo to abhi wala mit jata hai. **S9 ✅ v2.604.0** edit mein 👦 larka aur Note khule hain magar badalte nahi. **S10 🟠 ⏳** udhaar bina naam. **S11 ✅ v2.604.0** edit ka ⏳ / ❌ bill par nahi dikhta.
- **S12 ✅ v2.604.0** edit patti ki likhai halki; edit kholte hi camera khul jata; cancel bill par kis ne / kab nahi.
- **S13 ✅ v2.607.0** Likhi hui items ki list (chip): 9 kamiyan push se pehle theek (bahar tap = neeche ka button bhi dab jata tha · doosra scan bina dekhe save · ⋮ se kholo to list upar chhupi · PC ka der se jawab · camera khula ho to back poori screen se nikal deta).
- **S14 ✅ v2.607.0** Haath wala scanner + barcode ka form khula: code form ke bajaye Sale / Stock ki list ya Rate ke khane mein jata tha.
- **S15 🟡 ⏳** Likhi hui items: asal counter PC par POS ki search khirki, asal scanner aur label printer par abhi nahi dekha.
- Sab ka ek hal: khule bill ke andar EK pakki qatar, har haal mein: `✏️ Edit` (ya wajah + ab kya karein) · `↩ Wapsi` · `🖨 Print`.

### Audit screen (v2.605.0, 29 Dec 2026)
- Push se PEHLE chalaya: 30 kamiyan (6 bari), 29 ✅ usi update mein (jaldi do tap doosra button daba deta tha · likhi tadad gum · scan kar ke tadad bhoole to khamoshi · dobara ginwao phone ki ghari par · pakka karte waqt adhoore kaam ki khabar nahi · back / PDF).
- **A30 🟠 ⏳** phone Audit ke beech poori app band kar de (call / memory): dobara ☰ Audit kholna parta hai aur jo tadad abhi ✓ nahi hui woh jati hai. Likhi hui ginti mehfooz.
- **Search (v2.622.0)** ✅ 0 wale items ginti ki search bhar dete the · haath se likha doosra barcode + Enter ghalat item kholta tha · '49' dheere likho to code 9 khulta tha.
- **A31 🟡 ⏳** item us jagah ki POS list mein ho hi nahi: naam se na milta hai na 'Baqi naam' mein, sirf scan se. **A32 🟡 ⏳** malik ki pehli screen par search bhari ho aur audit us waqt khatam ho jaye = khali screen, back se theek.
- Bacha hua khatra (bug nahi, malik ka faisla): jis larke ko stock dekhne ki ijazat hai woh audit ke dauran Stock screen par system stock dekh sakta hai.

### Bank / HBL: Baqi (jaanch 29 Dec 2026, v2.604.0; nayi list v2.608.0)
- ✅ (v2.608.0) **B1 🔴** Jaldi do tap = agle bande ka paisa bhi lag jata hai (card hat-te hi agla Lagao ungli ke neeche; 0.26 s mein 2 entries, gaye par 2 transfer).
- ✅ (v2.608.0) **B2 🔴** ✕ (chhoro) ki wapsi app mein kahin nahi; sawal mein naam / raqam nahi; mulazim bhi kar sakta hai.
- ✅ (v2.608.0) **B3 🔴** Alfalah FT wali SMS ("28-Dec-26 21:19:18") ki tareekh app nahi parhti, PC parhta hai (`bank-sms.js` mein `bank-parchi.js` ki `dm` shaakh nahi). Nateeja: app khud nahi lagati, waqt gum, Lagao = entry AAJ ki tareekh mein. FT number mein bhi din hai: FT + saal + din (FT26362 = 28 Dec).
- ✅ (v2.608.0) **B4 🔴** Raat ko (PC band) aaye paise subah PC khud nahi lagata (`post()` ki 6 ghante ki hadd), aur screen par wajah nahi likhi.
- ✅ (v2.608.0) **B5 🟠** Ek nazar mein 2 entry (390x844), 1 (360x740); aaye ka card 178-385 px. Bank ka naam upar do dafa. "Sab lagao" nahi (8 aaye = 12 tap).
- ✅ (v2.608.0) **B6 🟠** Baqi ki ginti sab accounts ki, list sirf chune account ki ("21" likha, 11 nazar); ek account khatam = "Sab lag gaye" jhoot; data aane se pehle / net band par bhi wahi.
- ✅ (v2.608.0) **B7 🟠** Paigham ghalat: Alfalah ka paisa "-> HBL"; gaye par us khate ka naam nahi jis mein laga.
- ✅ (v2.608.0) **B8 🟠** ↩ wapas ke baad doosra phone / dobara khuli app phir khud laga sakti hai (`autoFail` sirf memory mein). (code se, chalaya nahi)
- ✅ (v2.608.0) **B9 🟠** Wasooli Baqi se 4 tap; anjaan naam par naya khata banane ka button nahi; ATM par murda Lagao; mahine ki patti kaali likhai neeli par; "Daily: Akhrajat" aaye paise par samajh nahi aata.
- Nayi list par doosri jaanch (33 haalat): 15 kamiyan, sab ✅ (v2.608.0): gaya paisa dobara dabane par do transfer · PC pehle laga de to wasooli gum · server mana kare to 'lag gayi' jhoot · ghalat khata wapas lene ke baad bhi yaad · apna paisa andaze se card mein · net band par khamoshi · keyboard mein naam chhupna · khata chunne ke baad screen khali.
- **B10 🟡 ⏳** Anjaan account wali SMS ('kaun sa account?') har account ki Baqi ginti mein aati hai.
- **B11 🟡 ⏳** 'Sab lagao' do din purani aur Wasooli wali entries chhor deta hai, screen par wajah nahi likhi.
### Item Sale + Larka Sale (jaanch 29 Dec 2026, v2.608.0; nayi screen v2.609.0)
- Pehli jaanch 30 kamiyan, sab ✅ (v2.609.0). Bari: purani tareekh agle din tak lagi rehti aur order us se banta · net dheema ho to ghalat raqam, Dobara nahi · larke ka adhoora number doosre ka number mita deta · ek larke ki PDF mein sab ki raqam · purane mahine ke bills 'koi bill nahi' · mulazim ki tick se Mera Khata khulta · stock khud nahi aata · andheri theme.
- Push se pehle doosri jaanch 25 kamiyan, 24 ✅ (v2.609.0): khirki mein purani tareekh aur talash · talash ke baad raqam sab bills ki · 'Kis bill mein bika' sirf ek din aur likha nahi · mahina badalte hi yaad ki hui tareekh ghalat · jura hua naam chup-chaap muqable se bahar · do alag nafe · barcode ki talash.
- **R1 🟡 ⏳** Khirki ke andar bill khula ho to phone ka back poori khirki band karta hai, pehle bill nahi.
- **R2 🟡 ⏳** PDF dekhne wali khirki mein (phone) daayein ke khane bahar reh jate hain, khiskana parta hai (poori app ki PDF khirki).

### Ikathi parchi '+p' aur 'tt' (jaanch 2 Jan 2027, v2.625.0, PC ek-parchi v1.0)
- ✅ theek kiye: der se likhe 't' ka note parchi se gum · do log ek saath +p = do parchiyan · din mein 150 list ke baad subah ke note gum · 'dobara' label ki jagah parchi chhapta tha · ikathi parchi par '50' / '0' aakhri note par lagta tha · jhooti 'sirf label nikle' khabar se dohra note · '0' wali tasveer par 'purana hai' · 10 min baad khud nikalti parchi · Business phone se 'dobara' par chup · pehle diya maal item ke saath nahi likha tha · app se badla note J number mein nahi milta tha.
- **P1 🟡 ⏳** app se note cancel / badla jaye to nikli hui ikathi parchi ki khabar kisi ko nahi jati (WhatsApp se badle to jati hai); phir +p likho to nayi sahi nikalti hai.
- Chalane ka raasta: `tools/jaal/ekp.test.cjs` ka `dukan()` (tasveer, likho, khud, group, chal).

### Barcode label WhatsApp se (jaanch 29 Dec 2026, v2.611.0, PC label-wa v1.5)
Badalna · 0 (roko) · dobara · note cancel · bana note theek (malik / Mubeen) - sab reply se.
- **W1** ✅ ghalat ginti likh di = koi raasta nahi tha (sab label nikalte, note bhi ghalat) · 'ok' / 'shukria' ke baad durusti gum · 'note nahi' samajh nahi aata tha.
- **W2** ✅ ❌ kam maal ke baad nayi cheez, phir '10 t' ghalat cheez par lagta tha · kai cheezon ke note par '0' = chup.
- **W3** ✅ PC ke ishare ('16 likhein', '200 tak') par reply = chup · 'dobara' ghalat list dekhta tha · album ke beech 'galat' agli cheez par.
- **W4** ✅ bohat tez likha number (sawal se pehle) gum · malik ka akela '1' hazri ko jata tha.
- **W5 🟡** '16 aur' (mazeed label) par tasveer dobara maangta hai, khud nahi jorta.
- **W6 🟡** 10 minute se purani cheez aakhri 't' ke ek note mein nahi aati (us ke apne paigham par reply 't' chalta hai).

### Stock (jaanch 30 Dec 2026, v2.612.0 + v2.613.0)
Gino · badlo · hatao · adhoori (Aur ginna) · scan · bill, sab chala kar dekha (malik / larka / chhupa stock).
- **S1** ✅ Enter par ginti save nahi hoti thi · khane mein purana hindsa (3 likho = 13) · Aaj ki ginti ki line khulti hi nahi thi · NT + G2 par ginti zaya.
- **S2** ✅ likha hua back / godam badalne / refresh par gum · net band = button atka · back = poori screen band.
- **S3** ✅ camera scan ne khud 1 likh kar save karwa diya · back par list upar · 30 item ke baad Enter ruk jata tha · adhoori ginti bina pooche pakki.
- **S4** ✅ chhupa stock 10 jagah nazar aata tha (label, camera ki talaash, PDF, Demand, bara card, paigham).
- **S6** ✅ (v2.613.0) khula item: doosre godam aur aakhri khareed nazar nahi aati thi · Item band ke sawal mein stock · ginti band ho to wajah nahi likhi thi · rate line mein tha to pehle → ab nahi likha tha.
- **S5 🟡** Sale aur Transfer note ki talaash mein stock nazar aata hai (chhupe stock wale larke ko bhi): bill / note banane ke liye chahiye; band karna malik ke kehne par.

### Label screen (jaanch 30 Dec 2026, v2.614.0)
Scan · number · Print · Rok do · Baqi · Transfer note · edit / cancel · net band · PC chup, sab chala kar dekha (malik / larka / PC / sirf Sale wala login).
- **L1** ✅ rack / sale / purchase se nikle label khud ☑ hote the aur note mein chale jate.
- **L2** ✅ note ja raha hota tha to label dobara ☑ rehte (do note ban jate) · note cancel / edit par nishan purana.
- **L3** ✅ apna adhoora note label ke note se mit jata tha · form mein badli tadad gum.
- **L4** ✅ 'Rok do' ke baad 'Baqi' = note mein maal zyada / kam.
- **L5** ✅ band packet scan karo to doosra wazan khud chun leta tha (ghalat rate ka label).
- **L6** ✅ kal ke label ka note banane ka raasta nahi · printer ki wajah larke ko Roman mein · PC par keyboard nahi · sirf Sale wale login ko note ka button.
- **L7 🟡** ☑ aur 'note ban gaya' ka nishan sirf usi phone par (doosre phone se note banao to pehle phone ko pata nahi).

### Daily ki search (jaanch 31 Dec 2026, v2.615.0)
Dhoondo · kholo · Edit · Delete / Wapas · Receipt · Khata · Us din · back, sab chala kar dekha (malik / larka tick ke saath aur baghair / PC), jsdom mein.
- **DS1** ✅ 'Us din ko kholo' ke baad Khata ya kisi aur screen se wapas = Daily purane din par reh jati, nayi entry us din mein chali jati.
- **DS2** ✅ search ka kul upar ke khanon se nahi milta tha ('Sirf khata' bhi jama).
- **DS3** ✅ neeche ki adhoori likhai gum · chip '‹' purani reh jati · POS bill se wapas par search gum.
- **DS4** ✅ 'Rs. 5000', 'hamza bhai', 'hamza ka khata' nahi milte the · 'hamza 5000' par 50,000 bhi · PC: nayi entry aate hi Enter ghalat line kholta.
- **DS5 🟡** tareekh likho ('25 dec') to sirf raasta batata hai, us din ko khud nahi kholta.
- **DS6 🟡 ⏳** larka search ke baghair bhi upar ki tareekh badal kar purana din dekh sakta hai (pehle se aisa): band karna malik ke kehne par.

### Mera Khata: list, khula khata, ⋮ ke chips (jaanch 31 Dec 2026, v2.614.0; ghaltiyan theek v2.616.0)
Har chip chala kar dekha (malik / larka / PC), jsdom mein. Naqsha: khata / entry / transfer dekho · banao · badlo · hatao · wapas · dhoondo · PDF / print ✅.
- **KH1** ✅ Card se payment: cash wapas limit par ruka to dobara Save se doosra transfer. **KH2** ✅ card ka transfer hatao to cash wapas akela reh jata.
- **KH3** ✅ Din ki entries: do transfer saath hatao to doosra ✕, dobara tick nahi. **KH4** ✅ ⇄ transfer aur card limit se bach jate the (edit mein raqam ghatana bhi).
- **KH5** ✅ 'Sab ki limit' haath wali limit badal deta, wapas nahi. **KH6** ✅ khate ki PDF: chuni tareekh ka Kul aaj ka baqaya. **KH7** ✅ list ki PDF screen wali list nahi thi, kul nahi.
- **KH8** ✅ Customers ki list print mein mulazim; net na ho to button atak jata. **KH9** ✅ Khata zero do tap = do transfer.
- **KH10** ✅ Dasti chip par jhoota 'Nahi hua' · larke ko murda 'Khata band' chip · 0300 / 92300 se number na milna · back se list ke chhaante na hatna.
- **KH11** ✅ (v2.617.0) list mein sirf 5 khate, ⋮ ki tarteeb aur ek kaam ke do chip: nayi shakal ban gayi.
- **KH14** ✅ (v2.617.0) wasooli ki tareekh lag jati thi, badalne / hatane ka raasta nahi; 'Aaj ki haalat' ka 🔔 khali screen par; band khate se paisa transfer; kaali theme mein kharcha khata safed par safed.
- **KH12** ✅ (v2.619.0) larka doosre mulazimon ke khate aur baqaya dekh sakta tha: ab ijazat kh.larka par.
- **KH13 🟡** pehle ke akele reh gaye 'cash wapas' khud nahi hate: malik dekh kar hataye.

### ⇄ Payment transfer (jaanch 31 Dec 2026, v2.617.0; ghaltiyan theek v2.618.0)
Har khana chala kar dekha (malik / larka), jsdom mein. Daily / Closing mein raqam nahi lagti ✅.
- **TR1** ✅ do kharche barabar raqam = khate se ek hi dafa kam. **TR2** ✅ kis se kis ko nahi likha, supplier ke khate par ulti line.
- **TR3** ✅ larke ka apna ghalat transfer: koi raasta nahi. **TR4** ✅ loan / card ki limit nahi poochhi jati. **TR5** ✅ reminder purani raqam ke saath zinda.
- **TR6** ✅ kai transfer: tareekh aur 'baad' adhoore, reminder lagta hi nahi. **TR9** ✅ khali tareekh = Save chup. **TR10** ✅ '0 transfer save'. **TR11** ✅ note mein ↩ code.
- **TR7** ✅ back / × = likhi lines gum. **TR8** ✅ ghalat khate SE ho gaya: Edit mein badalta nahi. (dono v2.620.0)
- **TR14** ✅ (v2.620.0) list khuli chhor kar Save = paisa purane naam ko; SE = ek line ka KO = aadhe save; ulta edit par limit ki tanbeeh nahi.
- **TR15 🟡** SE badalte waqt server nayi transfer mana kare to purani bhi hat chuki hoti hai (Deleted se wapas). **TR16 🟡** mulazim ka khata SE par khulta hai, ek ⇅ se theek.
- **TR12 🟡 ⏳** 'Naya account' ki ijazat band = larke ka transfer chip bhi gum (Settings mein transfer alag ON dikhta hai): Settings > Mulazim wale kaam mein.
- **TR13** ✅ (v2.623.0) HBL: do alag bank SMS, wohi khata wohi raqam 10 s ke andar = doosri entry kabhi kabhi nahi banti (`save()` ki wohi rok, id `bk…`). Malik se poochha.

### Settings › Mulazim: ijazat (jaanch 31 Dec 2026, v2.615.0 aur v2.617.0; raaste band v2.619.0)
Malik ki window (chips, ✏️ form, devices) aur har ijazat band kar ke larke ki app chala kar dekhi, jsdom mein. Sab ijazatein save hoti hain ✅.
- **MJ1** ✅ khuli app par ijazat badalne ka asar nahi hota tha. **MJ2** ✅ band screen 🗂 / search / History / note se khul jati. **MJ3** ✅ Transfer / Gaari / History ki PDF sab khaton ka baqaya.
- **MJ4** ✅ Edit khirki ka Delete. **MJ5** ✅ phone ki har screen hat jaye to poori app. **MJ6** ✅ stock band phir bhi number (Sale, transfer note, Rack bharo). **MJ7** ✅ bills ki list band phir bhi khulti.
- **MJ8** ✅ form mein screen utaro + Save = andar ki ijazat mit jati. **MJ9** ✅ doosre larkon ke khate, baqaya, salary ka hisaab (search aur History mein bhi). **MJ10** ✅ 'Naya account' band phir bhi naya kharcha khata.
- **MJ11 🟠 ⏳** Full larke ko Sale / Gaari tick ke baghair bhi dikhti hai aur un ke andar ki ijazat window mein nazar nahi aati · khulasa 'sab chalu' ghalat · 6 murda switch · har tap par khuli list band · History mein yeh nahi likha ke kya badla: hissa 2 (pehle namoona).
- **MJ12 🟡 ⏳** 'Naya account' band = larke ka transfer chip bhi gum (TR12): hissa 2.
- **MJ13 🟡** Khate band wale larke ko Dasti / Akhrajat / Bank mein khate par tap = '🔒 band hai' ka paigham (button dikhta hai).

### Save aur sync ka nishan (jaanch 2 Jan 2027, v2.621.0)
Entry likho jab khata load ho raha ho, net band ho, server mana kare, app beech mein band ho; jsdom, naqli server.
- **SV1** ✅ inkaar ke baad theek save, phir bhi '❌ Save nahi hui' atka. **SV2** ✅ reh gayi entry sirf phone mein, chip 'Synced'. **SV3** ✅ khata aane se pehle app band = entry gum lagi, dobara likhi = do. **SV4** ✅ khata load nahi hua, save ke baad 'Synced'. **SV5** ✅ waqti ghalti ko inkaar samjha.
- **SV8** ✅ (v2.624.0) transfer raste mein, likha 'Synced'. **SV9** ✅ jawab gum + net gaya = jhoota 'transfer nahi hua'. **SV10** ✅ khata aate hue edit ke baad delete rukta tha. **SV11** ✅ save ke beech logout = entry ki yaad mit jati.
- **SV6 🟡** tasveer wali entry apni tasveer ke peeche jati hai. **SV7 🟡** ek PC par do tab, aadhi raat ka waqt, tasveer wali entry: nahi dekhe gaye.

## 3. Abhi nahi dekhi gayi screens
Bank ka Din-war aur card ka hissa, Reminder, Factory, Hazri, WhatsApp Parchi Sale, Voucher posting, Settings (Mulazim ke ilawa).
