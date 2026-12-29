/* 🛡 JAAL — v2.605.0 📋 Audit screen (stock-audit.js): farzi godam, naqli PC (har ginti par us waqt ka stock + bill). Malik ka poora chakkar aur larke ka poora chakkar, asal dabane ke saath.
   Jaancha jata hai: harf + rack number khud · scan / haath wala scanner / naam · carton + piece · jama / badlo · edit + hatao + wapas · "nahi hai" · dobara gino · larke ko system ka stock KABHI nahi ·
   farq ka hisaab (bikri beech mein) · pakka + POS bill sirf malik · bill ke baad der wali ginti · bill wapas · dobara kholo · ek screen par 8+ line. */
const B = 'businesses/noor-traders/';
const bad = (m, x) => { throw Error('JAAL: ' + m + ' ' + JSON.stringify(x === undefined ? '' : x)); };
/* naqli PC: sp = us jagah ka stock (window.__audS badal sakta hai) + _adj ka bill */
const PC = () => { const J = window.__JAAL, B = 'businesses/noor-traders/', done = new Set(); window.__audS = window.__audS || {}; window.__audB = [];
  const st = (b, i) => { const k = b + ':' + i; if (window.__audS[k] != null) return window.__audS[k]; const x = J.db.get(B + 'posStock/b' + b)?.items.find(r => String(r.id) === String(i)); return x ? x.stock : 0; };
  clearInterval(window.__audT); window.__audT = setInterval(() => { for (const k of [...J.db.keys()]) { const v = J.db.get(k); if (!v) continue;
    if (k.includes('/stockAudit/') && v.ty === 'c' && !v.del && v.spT !== v.t && !window.__audOff) J.put(k, { ...v, sp: st(v.b, v.i), spT: v.t });
    if (k.includes('/stockCount/_adj-') && v.aud && v.status === 'new' && !done.has(k)) { done.add(k); window.__audB.push(v); for (const x of v.items) window.__audS[v.branch + ':' + x.id] = st(v.branch, x.id) + (x.z ? x.qty : -x.qty);
      J.put(k, { ...v, status: 'done' }); const p = J.db.get(B + 'stockAudit/' + v.aud), kam = v.items.filter(x => !x.z).length; J.put(B + 'stockAudit/' + v.aud, { ...p, bls: { ...p.bls, [v.bk]: { ...p.bls[v.bk], st: 'ok', dn: Date.now(), sale: '0000152' + window.__audB.length, ret: kam < v.items.length ? '000088' : '', tot: -1234 } } }); } } }, 60); };
const SEED = rich => { const J = window.__JAAL, B = 'businesses/noor-traders/', now = Date.now(), aid = 'a2-namoona', its = J.db.get(B + 'posStock/b2').items, it = i => its.find(x => x.id === i);
  J.put(B + 'stockAudit/' + aid, { ty: 'p', b: 2, nm: 'Godam 1', st: 'on', at: now - 5 * 3600e3, by: 'x', byN: 'Malik', ph: rich ? { p1aaaaaa: { l: 'A', n: 'Bilal N', r: 14, t: now - 5 * 3600e3 }, p2aaaaaa: { l: 'B', n: 'Hamza N', r: 11, t: now - 5 * 3600e3 } } : {} });
  J.put(B + 'stockCount/_aud', { on: { 2: aid } }); if (!rich) return;
  const put = (rack, i, q, o = {}) => { const x = it(i), pk = x.pack, c = pk > 1 ? Math.floor(q / pk) : 0; J.put(`${B}stockAudit/${aid}_${rack}_${i}`, { ty: 'c', a: aid, b: 2, r: rack, i: String(i), nm: x.name, c, p: q - c * pk, z: {}, q, pk, s: x.stock, t: o.t || now - 20 * 60e3, by: 'x', byN: o.n || (rack[0] === 'B' ? 'Hamza N' : 'Bilal N') }); };
  /* 100: 140 system, A-1 mein 64 + A-7 mein 16 = 80 (kam 60 = 3 ctn+) · 104 theek · 106 do kam (mehnga = bara) · 108 das zyada (chhota) · 103: nahi mila · 115 aur saathi: B-3 aur A-9 ek hi rack */
  put('A-1', 100, 64); put('A-7', 100, 16); put('A-1', 104, it(104).stock); put('A-2', 106, it(106).stock - 2); put('B-1', 108, it(108).stock + 10, { t: now - 3 * 60e3 }); put('-', 103, 0);
  for (const i of [109, 110, 111, 112, 113, 115]) { const q = it(i).stock; put('A-9', i, q, { t: now - 40 * 60e3 }); put('B-3', i, q, { t: now - 30 * 60e3 }); }
  J.put(`${B}stockAudit/${aid}_u_8961234567890`, { ty: 'u', a: aid, b: 2, r: 'A-4', cd: '8961234567890', q: 12, t: now - 3600e3, by: 'x', byN: 'Bilal N' }); };
module.exports = ({ click }) => {
  const kit = p => { const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
    const tap = async (s, n = 0) => { const e = p.locator('#audDlg ' + s).nth(n); await e.waitFor({ state: 'visible', timeout: 4000 }).catch(() => bad('button nahi mila', s)); await p.waitForFunction(() => !(document.getElementById('audDlg')._hold > performance.now()), null, { timeout: 3000 }); await e.click({ timeout: 4000 }).catch(er => bad('tap nahi laga ' + s, String(er.message).split('\n')[0])); await w(130); };
    const txt = () => ev(() => document.getElementById('audDlg').innerText.replace(/\s+/g, ' ')), has = async (m, r) => { const t = await txt(); if (!r.test(t)) bad(m, t.slice(0, 700)); }, no = async (m, r) => { const t = await txt(); if (r.test(t)) bad(m, t.match(r)[0]); };
    const pad = async s => { for (const c of String(s)) await tap(`[data-aud="k|${c}"]`); }, rows = f => ev(f => [...window.__JAAL.db].filter(([k, v]) => k.includes('/stockAudit/') && v && v.ty === 'c' && !v.del).map(([, v]) => ({ r: v.r, i: v.i, q: v.q, c: v.c, p: v.p, z: v.z })), f);
    const scan = async (c, ms = 420) => { await ev(c => { window.__bc = c; }, c); await w(ms); await ev(() => { window.__bc = ''; }); }, hid = async c => { await p.keyboard.type(c, { delay: 4 }); await p.keyboard.press('Enter'); await w(260); };
    const over = async m => { const o = await ev(() => { const d = document.getElementById('audDlg'), M = document.getElementById('audM'); const L = [...d.querySelectorAll('button,.aud-r,.aud-h,.aud-card,h1,.aud-pill')].filter(e => e.getBoundingClientRect().height && !e.closest('#audS[hidden]')).filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }); const cut = [...d.querySelectorAll('.aud-go,.aud-cb,.aud-bx,.aud-iv em,.aud-pad button,.aud-b2,.aud-lk')].filter(e => e.getBoundingClientRect().height && e.scrollWidth > e.clientWidth + 2); return { side: L.slice(0, 3).map(e => e.className + ' ' + e.innerText.slice(0, 30)), sc: M.scrollWidth - M.clientWidth, cut: cut.slice(0, 3).map(e => e.className + ' ' + e.innerText.slice(0, 30)) }; }); if (o.side.length || o.sc > 1 || o.cut.length) bad('screen se bahar / kati hui: ' + m, o); };
    return { w, ev, tap, txt, has, no, pad, rows, scan, hid, over }; };
  const mock = p => p.evaluate(() => { window.__bc = ''; window.BarcodeDetector = class { static async getSupportedFormats() { return ['ean_13', 'code_128']; } async detect() { return window.__bc ? [{ rawValue: window.__bc }] : []; } }; });
  const open = async (p, rich) => { await p.evaluate(() => { try { document.getElementById('snCard')?.hidePopover(); } catch {} localStorage.removeItem('sam-aud-last'); }); await mock(p); if (rich != null) await p.evaluate(SEED, rich); await p.evaluate(PC); await click('#audNav')(p); await p.waitForTimeout(1500); };
  const code = i => String(8960000000000 + (i - 100) * 137);
  /* ---------------- LARKA (malik bhi "Main bhi ginoon" se yehi screen) ---------------- */
  const larka = async p => { const K = kit(p), { w, ev, tap, has, no, pad, rows, scan, hid, over } = K, own = await ev(() => window.__JAAL_WHO.role === 'owner');
    await open(p, false); if (own) { await has('home', /Godam 1[\s\S]*0 gine · 24 baqi/); await tap('[data-aud="me"]'); await w(700); }
    await has('rack ka number khud', /Rack A-1[\s\S]*A-1/); await over('khali rack'); if (!own) await no('larke ko system ka stock', /System|farq/i);
    /* scan -> carton -> piece -> ✓ */
    await scan(code(100)); await has('item khula', /Mujahid Tea 950gm/); await over('item'); await pad('3'); await tap('[data-aud="nx"]'); await pad('4'); await has('kul', /52/); await tap('[data-aud="save"]'); await w(200);
    let R = await rows(); if (JSON.stringify(R) !== JSON.stringify([{ r: 'A-1', i: '100', q: 52, c: 3, p: 4, z: {} }])) bad('pehli ginti', R);
    /* wohi item usi rack mein dobara: jama · badlo */
    await w(1200); await scan(code(100)); await has('pehle likha', /(Pehle|پہلے) 52/); await pad('1'); await has('jama ka jor', /52 \+ 16 = 68/); await tap('[data-aud="save"]'); R = await rows(); if (R[0].q !== 68 || R[0].c !== 4) bad('jama', R);
    await w(1200); await scan(code(100)); await tap('[data-aud="mode|badlo"]'); await pad('2'); await tap('[data-aud="save"]'); R = await rows(); if (R[0].q !== 32) bad('badlo', R);
    /* haath wala scanner: item ke baad item, agla scan = pichhla khud save; chhota code (49 jaisa) bhi */
    await ev(() => { const J = window.__JAAL, k = 'businesses/noor-traders/posStock/b2', v = J.db.get(k); J.put(k, { ...v, items: v.items.map(x => x.id === 115 ? { ...x, bc: ['49'] } : x) }); }); await w(900);
    await hid(code(103)); await has('scanner se khula', /Lux Soap Rose/); await p.keyboard.type('12', { delay: 160 }); await w(250); await hid('49'); R = await rows(); if (!R.some(x => x.i === '103' && x.c === 12 && x.p === 0)) bad('agla scan = pichhla save', R); await has('chhota code', /National Salt/);
    await p.keyboard.type('2', { delay: 160 }); await w(250); await p.keyboard.press('Enter'); await w(250); R = await rows(); if (!R.some(x => x.i === '115' && x.c === 2)) bad('Enter = ✓', R); if (await ev(() => !document.getElementById('audCam').hidden)) bad('haath wale scanner par camera band hona chahiye');
    /* naam se: Urdu / Roman, khula kg wala item (sirf ek khana, nuqta) */
    await p.fill('#audQ', 'cheeni'); await w(350); await tap('[data-aud="open|120"]'); await tap('[data-aud="nx"]'); await pad('12.5'); await tap('[data-aud="save"]'); R = await rows(); if (!R.some(x => x.i === '120' && x.p === 12.5 && x.c === 0)) bad('kg wali ginti', R);
    /* line dabao = edit (pehli digit purani ko badal de) · hatao · wapas */
    const id120 = await ev(() => [...window.__JAAL.db.keys()].find(k => /_A-1_120$/.test(k)).split('/').pop()); await tap(`[data-aud="edit|${id120}"]`); await pad('9'); await tap('[data-aud="save"]'); R = await rows(); if (!R.some(x => x.i === '120' && x.q === 9)) bad('edit', R);
    await tap(`[data-aud="edit|${id120}"]`); await tap('[data-aud="del"]'); R = await rows(); if (R.some(x => x.i === '120')) bad('hatao', R); await tap('[data-aud="undo"]'); R = await rows(); if (!R.some(x => x.i === '120' && x.q === 9)) bad('wapas', R);
    /* khali ✓ kuch na likhe · zyada lage to ek dafa poochhe */
    await hid(code(104)); await tap('[data-aud="save"]'); await has('khali par paigham', /Pehle tadad likhein|پہلے تعداد/); await pad('90'); await tap('[data-aud="save"]'); await has('zyada par sawal', /phir gin lein|پھر گن لیں/); R = await rows(); if (R.some(x => x.i === '104')) bad('zyada bina poochhe save', R); await over('zyada wala sawal'); await tap('[data-aud="k|bk"]'); await tap('[data-aud="k|bk"]'); await pad('1'); await tap('[data-aud="save"]'); R = await rows(); if (!R.some(x => x.i === '104' && x.c === 1)) bad('theek kar ke save', R);
    /* anjaan barcode */
    await hid('8969999999991'); await has('anjaan', /nahi mila|system mein nahi/i); await pad('6'); await tap('[data-aud="save"]'); if (!(await ev(() => [...window.__JAAL.db].some(([k, v]) => /_u_8969999999991$/.test(k) && v.q === 6)))) bad('anjaan barcode save nahi hua');
    const g1 = 5; await has('rack ki ginti', new RegExp(g1 + ' (items|آئٹم)')); await over('bhara rack');
    /* rack poora -> naya number -> wapas -> poora */
    await tap('[data-aud="done"]'); await has('agla rack', /Rack A-2/); await has('pichhla band', /A-1/); await tap('[data-aud="undo2"]'); await has('wapas A-1', /Rack A-1/); await tap('[data-aud="done"]'); await over('naya rack');
    /* jo reh gaya: nahi hai + wapas + dobara gino */
    const n0 = await ev(() => { const J = window.__JAAL, k = [...J.db.keys()].find(k => /stockAudit\/a2-namoona$/.test(k)); J.put(k, { ...J.db.get(k), rc: { 103: Date.now() } }); return 1; }); await w(300);
    await tap('[data-aud="left"]'); await has('dobara gino', /Lux Soap Rose[\s\S]*A-1/); await over('jo reh gaya'); const L = await ev(() => document.querySelectorAll('#audM [data-aud^="nahi|"]').length); if (L !== 19) bad('24 mein se 5 gine = 19 baqi chahiye', L);
    await tap('[data-aud="nahi|101"]'); R = await rows(); if (!R.some(x => x.i === '101' && x.r === '-' && x.q === 0)) bad('nahi hai', R); if (!(await ev(() => document.querySelector('[data-aud="nahix|101"]')?.closest('.aud-r').previousElementSibling || document.querySelector('[data-aud="nahix|101"]')))) bad('nahi hai = line apni jagah rahe'); await tap('[data-aud="nahix|101"]'); R = await rows(); if (R.some(x => x.i === '101')) bad('nahi hai ka wapas', R);
    await tap('[data-aud^="rc|103"]'); await has('wohi rack', /Rack A-1/); await pad('1'); await tap('[data-aud="save"]'); R = await rows(); if (!R.some(x => x.i === '103' && x.r === 'A-1' && x.c === 1)) bad('dobara ginti = badlo', R); await w(200); if (await ev(() => !!document.querySelector('[data-aud^="rc|103"]'))) bad('dobara gino list se nahi hata');
    /* phone ka back = ek qadam */
    await ev(() => window.ntAudClose()); await w(200); if (!(await ev(() => document.getElementById('audDlg').open)) || !/Rack A-2/.test(await K.txt())) bad('back = rack', (await K.txt()).slice(0, 120));
    /* har scan = 1 */
    await tap('[data-aud="menu"]'); await tap('[data-aud="hs"]'); await hid(code(118)); await hid(code(118)); await hid(code(118)); R = await rows(); if (!R.some(x => x.i === '118' && x.r === 'A-2' && x.q === 3)) bad('har scan = 1', R); if (!own) { await no('larke ko system ka stock (2)', /System|farq/i); }
    /* dubara kholo = wohi rack */
    for (let i = 0; i < 5 && await ev(() => document.getElementById('audDlg').open); i++) { await ev(() => window.ntAudClose()); await w(120); } if (await ev(() => document.getElementById('audDlg').open)) bad('back se band nahi hui'); await click('#audNav')(p); await w(1100); if (own) await tap('[data-aud="me"]'); await w(500); await has('dobara khola = wohi rack', /Rack A-2/);
    /* malik ne band kiya = larke ki screen khud hat jaye */
    await ev(() => clearInterval(window.__audT)); };
  /* ---------------- MALIK ---------------- */
  const malik = async p => { const K = kit(p), { w, ev, tap, txt, has, no, pad, rows, over } = K; await open(p, true); await over('home');
    await has('home', /Godam 1[\s\S]*11 gine · 13 baqi[\s\S]*A-9 aur B-3 ek hi rack[\s\S]*1 barcode system mein nahi[\s\S]*Kaun kahan/);
    if (await ev(() => window.__JAAL_WHO.pc)) await w(100);
    await tap('[data-aud^="dup|"]'); await has('dohra rack', /6 items/); await over('dohra rack'); await tap('[data-aud="rmrack|B-3"]'); await no('dohra rack hata', /ek hi rack lagte/);
    await tap('[data-aud^="sum|"]'); await has('hisaab', /Bara farq · 2[\s\S]*Mujahid Tea 950gm[\s\S]*Nahi mila · 1[\s\S]*Gine hi nahi · 13/); await over('hisaab');
    const t0 = await txt(); if (!/Gina 5 ctn · System 12 ctn \+ 4/.test(t0)) bad('carton + piece likhai', t0.slice(0, 500));
    await tap('[data-aud$="|100"]'); await has('racks', /A-1[\s\S]*A-7/); await over('item ki patti'); await tap('[data-aud^="again1|"]'); if (!(await ev(() => window.__JAAL.db.get('businesses/noor-traders/stockAudit/a2-namoona').rc[100]))) bad('dobara ginwao');
    await tap('[data-aud$="|106"]'); await tap('[data-aud^="fix|"]'); await pad('56'); await tap('[data-aud="save"]'); let R = await rows(); if (!R.some(x => x.i === '106' && x.q === 56)) bad('malik ka edit', R.filter(x => x.i === '106'));
    await has('wapas hisaab par', /Bara farq/); await tap('[data-aud="tell"]');
    await tap('[data-aud="pakka"]'); await has('pakka patti', /Kami[\s\S]*Zyada[\s\S]*Gine hi nahi: 13/); await over('pakka patti'); await tap('[data-aud="pbill"]'); await w(500);
    const b = await ev(() => window.__audB[0]); const m = Object.fromEntries((b?.items || []).map(x => [x.id, (x.z ? 1 : -1) * x.qty])); const st = await ev(() => Object.fromEntries(window.__JAAL.db.get('businesses/noor-traders/posStock/b2').items.map(x => [x.id, x.stock])));
    if (!b || b.kind !== 'dono' || b.branch !== 2 || m[100] !== 80 - st[100] || m[108] !== 10 || m[103] !== -st[103] || m[104] || m[106]) bad('bill ki lines ghalat', { m, st100: st[100], st103: st[103] });
    await has('bill ban gaya', /POS bill[\s\S]*Sale 1521/); await over('pakka hisaab'); const a = await ev(() => window.__JAAL.db.get('businesses/noor-traders/stockCount/_aud')); if (a.on?.[2] || !a.pk?.[2]?.i.includes('100')) bad('_aud nishan', a);
    if (await ev(() => !!document.querySelector('[data-aud="bill"]'))) bad('bill ban chuka, phir bhi button hai');
    /* der se aayi ginti (net wala phone): bill ke BAAD gini — naya stock us ka hai */
    await ev(() => { const J = window.__JAAL, k = 'businesses/noor-traders/stockAudit/a2-namoona_A-20_100', x = J.db.get('businesses/noor-traders/stockAudit/a2-namoona_A-1_100'); J.put(k, { ...x, r: 'A-20', c: 1, p: 0, q: 16, t: Date.now(), sp: null, spT: 0 }); }); await w(500); await has('der wali ginti', /1 aur bill mein/);
    await tap('[data-aud="bill"]'); await tap('[data-aud="yes"]'); await w(500); const b2 = await ev(() => window.__audB[1]); if (!b2 || b2.items.length !== 1 || b2.items[0].id !== '100' || !b2.items[0].z || b2.items[0].qty !== 16) bad('der wali ginti ka bill', b2);
    /* bill wapas = ulta; phir dobara kholo */
    await tap('[data-aud="menu"]'); await over('⋮'); await tap('[data-aud="unbill"]'); await tap('[data-aud="yes"]'); await w(500); const b3 = await ev(() => { const s = {}; for (const b of window.__audB) for (const x of b.items) s[x.id] = (s[x.id] || 0) + (x.z ? x.qty : -x.qty); return s; }); if (Object.values(b3).some(q => Math.abs(q) > 0.001)) bad('bill wapas ke baad jor 0 nahi', b3);
    await tap('[data-aud="menu"]'); await tap('[data-aud="reopen"]'); await w(300); await has('dobara khula', /Pakka karo/); if (!(await ev(() => window.__JAAL.db.get('businesses/noor-traders/stockCount/_aud').on[2]))) bad('dobara khula magar _aud nahi');
    /* koi nahi hai · jagah band · purane · naya shuru */
    await tap('[data-aud="grp|baqi"]'); await over('gine hi nahi ki list'); await tap('[data-aud="allno"]'); await tap('[data-aud="yes"]'); R = await rows(); if (R.filter(x => x.r === '-').length !== 14) bad('sab nahi hain', R.filter(x => x.r === '-').length); await tap('[data-aud="undo"]'); R = await rows(); if (R.filter(x => x.r === '-').length !== 1) bad('sab nahi hain ka ikattha wapas', R.filter(x => x.r === '-').length);
    await tap('[data-aud="menu"]'); await tap('[data-aud="stop"]'); await tap('[data-aud="yes"]'); await w(300); await has('band ho gaya', /Shuru karo/); await has('adhoora likha', /adhoora/); await tap('[data-aud^="start|2"]'); await has('adhoora ya naya', /Pehle wala jari rakho/); await over('adhoora patti'); await tap('[data-aud="re2|a2-namoona"]'); await w(300); await has('wahin se jari', /gine · /); await tap('[data-aud^="sum|"]'); await tap('[data-aud="menu"]'); await tap('[data-aud="stop"]'); await tap('[data-aud="yes"]'); await w(300); await tap('[data-aud^="start|2"]'); await tap('[data-aud="start2|2"]'); await w(400); const on = await ev(() => window.__JAAL.db.get('businesses/noor-traders/stockCount/_aud').on[2]); if (!/^a2-/.test(on) || on === 'a2-namoona') bad('naya audit', on);
    /* Stock screen: chalte audit mein ginti band */
    for (let i = 0; i < 6 && await ev(() => document.getElementById('audDlg').open); i++) { await ev(() => window.ntAudClose()); await w(120); } await click('#stockNav')(p); await w(1200); if (!(await ev(() => /Audit chal raha hai/.test(document.getElementById('summary').innerText)))) bad('Stock screen par patti nahi');
    await click('.sk-aud')(p); await w(900); await tap('[data-aud^="sum|"]'); await ev(() => clearInterval(window.__audT)); };
  /* ---------------- UNGLI: insaan agent ne jo pakra (29 Dec) — jaldi do tap, likhi hui tadad, bhooli hui tadad, ghalat rack ---------------- */
  const ungli = async p => { const K = kit(p), { w, ev, tap, has, no, pad, rows, hid } = K, own = await ev(() => window.__JAAL_WHO.role === 'owner'), J = 'businesses/noor-traders/stockAudit/';
    const dbl = async s => { const e = p.locator('#audDlg ' + s).first(); await p.waitForFunction(() => !(document.getElementById('audDlg')._hold > performance.now()), null, { timeout: 3000 }); const b = await e.boundingBox(); if (!b) bad('button nahi', s); const x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.click(x, y); await w(110); await p.mouse.click(x, y); await w(150); };
    await open(p, false); if (own) { await tap('[data-aud="me"]'); await w(700); } let R;
    await hid(code(100)); await pad('3'); await dbl('[data-aud="save"]'); await has('do tap = rack band nahi', /Rack A-1/); R = await rows(); if (R.length !== 1 || R[0].q !== 48) bad('do tap save', R);
    await dbl('[data-aud="done"]'); await has('rack poora ek dafa', /Rack A-2/); await tap('[data-aud="undo2"]'); await has('wapas', /Rack A-1/);
    /* likhi hui tadad: doosri line dabao · back · dono par lag jaye, Wapas se hat jaye */
    await hid(code(103)); await pad('2'); await tap('[data-aud^="edit|"]'); R = await rows(); if (!R.some(x => x.i === '103' && x.c === 2)) bad('doosri line = pehli gayab', R); await has('kya likha', /Likh liya|لکھ لیا/); await ev(() => window.ntAudClose()); await w(500); await tap('[data-aud="undo"]'); R = await rows(); if (R.some(x => x.i === '103')) bad('Wapas nahi hua', R);
    await hid(code(109)); await pad('4'); await ev(() => window.ntAudClose()); await w(200); R = await rows(); if (!R.some(x => x.i === '109' && x.q > 0)) bad('back par tadad gayab', R);
    /* scan kiya, tadad bhool gaye, agla scan */
    await hid(code(110)); await hid(code(111)); await has('bhooli hui tadad', /ki tadad nahi likhi|تعداد نہیں لکھی/); await tap('[data-aud="undo"]'); await pad('1'); await tap('[data-aud="save"]'); R = await rows(); if (!R.some(x => x.i === '110') || R.some(x => x.i === '111')) bad('Likho = wohi item', R);
    /* dheema scanner (85 ms fi harf) · haath se 12 + Enter tez (60 ms) */
    await p.keyboard.type(code(112), { delay: 85 }); await p.keyboard.press('Enter'); await w(300); if (!(await ev(() => !!document.querySelector('#audDlg .aud-op')))) bad('dheema scanner'); await p.keyboard.press('Tab'); await p.keyboard.type('12', { delay: 60 }); await p.keyboard.press('Enter'); await w(300); R = await rows(); if (!R.some(x => x.i === '112' && (x.c === 12 || x.p === 12))) bad('12 Enter = tadad', R);
    /* pad ka button + keyboard ka Enter = save (33 nahi) */
    await hid(code(113)); await tap('[data-aud="nx"]'); await pad('3'); await p.keyboard.press('Enter'); await w(250); R = await rows(); if (!R.some(x => x.i === '113' && (x.c === 3 || x.p === 3))) bad('pad 3 + Enter', R.filter(x => x.i === '113'));
    /* ghalat rack: khuli line mein rack ka naam dabao */
    await tap('[data-aud="done"]'); await hid(code(104)); await pad('1'); await tap('[data-aud="save"]'); await tap('[data-aud^="edit|"]'); await tap('[data-aud="rkp"]'); await K.over('rack ki patti'); await tap('[data-aud="rkx|A-1"]'); R = await rows(); if (!R.some(x => x.i === '104' && x.r === 'A-1') || R.some(x => x.i === '104' && x.r === 'A-2')) bad('rack nahi badla', R.filter(x => x.i === '104')); await tap('[data-aud="undo"]'); R = await rows(); if (!R.some(x => x.i === '104' && x.r === 'A-2')) bad('rack ka wapas', R.filter(x => x.i === '104'));
    /* ⋮ patti khuli + scan · purana rack, back = apna rack */
    await tap('[data-aud="menu"]'); await hid(code(115)); await pad('1'); await tap('[data-aud="menu"]'); await tap('[data-aud="racks"]'); await tap('[data-aud="rack|A-1"]'); await has('purana rack khula', /Rack A-1/); R = await rows(); if (!R.some(x => x.i === '115' && x.r === 'A-2')) bad('⋮ se rack = tadad gayab', R.filter(x => x.i === '115')); await ev(() => window.ntAudClose()); await w(150); await has('back = apna rack', /Rack A-2/);
    /* jo reh gaya: do tap = ek hi item · list apni jagah · Urdu mein dhoondo */
    await tap('[data-aud="left"]'); const n0 = await ev(() => document.querySelectorAll('#audM [data-aud^="nahi|"]').length); await dbl('[data-aud^="nahi|"]'); R = await rows(); if (R.filter(x => x.r === '-').length !== 1) bad('do tap = do item 0', R.filter(x => x.r === '-')); if (await ev(() => document.querySelectorAll('#audM [data-aud^="nahi|"]').length) !== n0 - 1) bad('nahi ke baad list');
    await ev(() => { document.getElementById('audM').scrollTop = 260; }); const s0 = await ev(() => document.getElementById('audM').scrollTop); await tap('[data-aud^="open|"]', Math.min(8, n0 - 2)); await pad('1'); await tap('[data-aud="save"]'); await w(150); const s1 = await ev(() => document.getElementById('audM').scrollTop); if (s0 > 60 && Math.abs(s1 - s0) > 70) bad('list upar chali gayi', { s0, s1 });
    await no('larke ko system ka stock', own ? /$^/ : /System|farq/i);
    /* do tez back (Android khud khirki band karta hai) = ek ek qadam */
    await ev(() => document.getElementById('audDlg').close()); await w(200); if (!(await ev(() => document.getElementById('audDlg').open))) bad('tez back ne poora Audit band kar diya'); await has('tez back = rack', /Rack A-2/); await ev(() => clearInterval(window.__audT)); };
  return [
    { k: 'audungli', t: '📋 Audit: jaldi do tap · likhi tadad · ghalat rack', go: ungli, want: /Rack A-2/ },
    { k: 'audlarka', t: '📋 Audit: larka gin raha hai', go: larka, want: /Rack A-2/ },
    { k: 'audmalik', t: '📋 Audit: malik ka hisaab + bill', go: malik, want: /Godam 1/, who: 'owner', pc: 1 },
    { k: 'audhome', t: '📋 Audit: malik ki pehli screen', go: async p => { await open(p, true); }, want: /Kaun kahan/, who: 'owner', pc: 1 },
    { k: 'audsum', t: '📋 Audit: hisaab', go: async p => { await open(p, true); await kit(p).tap('[data-aud^="sum|"]'); }, want: /Bara farq/, who: 'owner' },
    { k: 'auditem', t: '📋 Audit: item + pad', go: async p => { const K = kit(p); await open(p, false); if (await K.ev(() => window.__JAAL_WHO.role === 'owner')) { await K.tap('[data-aud="me"]'); await K.w(600); } await K.hid(code(103)); await K.pad('4'); await K.tap('[data-aud="save"]'); await K.hid(code(109)); await K.pad('2'); await K.tap('[data-aud="save"]'); await K.hid(code(100)); await K.pad('5'); await K.tap('[data-aud="nx"]'); await K.pad('7'); }, want: /Mujahid Tea/ },
    { k: 'audleft', t: '📋 Audit: jo reh gaya', go: async p => { const K = kit(p); await open(p, true); if (await K.ev(() => window.__JAAL_WHO.role === 'owner')) { await K.tap('[data-aud="me"]'); await K.w(600); } await K.ev(() => { const J = window.__JAAL, k = 'businesses/noor-traders/stockAudit/a2-namoona'; J.put(k, { ...J.db.get(k), rc: { 100: Date.now(), 108: Date.now() } }); }); await K.w(300); await K.tap('[data-aud="left"]'); }, want: /Mujahid Tea/ },
  ];
};
