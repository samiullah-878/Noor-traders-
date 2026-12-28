/* 🛡 JAAL — v2.602.0 ⚡ bill check jaldi (bill-quick.js): 13 farzi khule bill + naqli PC (update 0.9 s, post 1.5 s), har naap par poora chakkar.
   Phone / tang khirki = sirf bill · PC = list + bill + tasveer. Jaancha jata hai: laal line sahi bill par · bin dekhi laal line par post NAHI · "Theek hai" = agla bill + post peeche + check · do dafa tap = EK post ·
   rate badla = pehle update phir post · PC mana kare = laal line rehti hai aur check NAHI · Rok do = post NAHI · naya purchase aur % ke chips isi screen se · mulazim = sirf check · ⋮ se nazara badalna. */
const SEED = () => { const J = window.__JAAL, db = J.db, B = 'businesses/noor-traders/', items = [...db].find(([k]) => k.endsWith('/posStock/b1'))[1].items;
  const base = [[106, 24], [102, 60], [107, 36], [109, 48], [110, 12], [103, 96], [104, 24], [112, 144], [113, 24], [115, 40], [117, 48], [118, 72]], sup = ['p-s1', 'p-s2', 'p-s3', 'p-s4', 'p-s5', 'p-s6'], now = Date.now(), prev = {};
  const mk = (n, i, o = {}) => { const L = base.slice(0, o.n || (3 + (i * 5) % 10)).map(([id, q]) => { const x = items.find(r => r.id === id); return { itemId: id, name: x.name, qtyPcs: q + i * 12, ratePcs: x.prate, godamId: 1, sr: { r: x.rate, r2: x.rate2, w: x.wrate, ws: x.ws } }; });
    prev[n] = L.map(l => [l.itemId, l.ratePcs, 0, 0, 9]);
    if (o.bad) { L[1].ratePcs = Math.round(L[1].sr.ws * 101) / 100; L[2].sr = { ...L[2].sr, ws: Math.round(L[2].ratePcs * 0.96) }; }
    const tot = Math.round(L.reduce((s, l) => s + l.qtyPcs * l.ratePcs, 0)), at = now - (o.d || 0) * 864e5 - (40 - i) * 60e3, day = new Date(at + 5 * 3600e3).toISOString().slice(0, 10), id = 'pos-' + n;
    J.put(B + 'blueKhata/' + id, { id, type: 'entry', partyId: sup[i % 6], kind: 'borrow', amount: tot * 100, date: day, note: 'POS Purchase 0000' + n, purchase: true, posStatus: 1, by: 'pos-sync', updatedBy: 'pos-sync', createdAt: at, updatedAt: at, rev: 1, ...(o.pn ? { pn: o.pn } : {}) });
    J.put(B + 'posBills/' + id, { purchaseId: n, billNo: '0000' + n, stamp: 'x' + n, date: day, docStatus: 1, lines: L, updatedAt: now }); };
  for (let i = 0; i < 13; i++) mk(3161 + i, i, { d: i ? 0 : 1, bad: [1, 4].includes(i), n: i === 1 ? 12 : 0, pn: i === 3 ? { photos: 0, goodsPhotos: 0, billPhotos: 1 } : null });
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 1200); g.fillStyle = '#123'; g.font = '40px Arial'; for (let i = 0; i < 20; i++) g.fillText('Farzi bill line ' + i + '   12 x 340', 60, 100 + i * 52);
  J.put(B + 'entryPhotos/pos-3164', { billPhotos: [c.toDataURL('image/jpeg', .7)], goodsPhotos: [], by: 'x', at: now });
  J.put(B + 'posStats/billPrev', { j: JSON.stringify(prev), n: 13, at: now, v: '1.1' });
  const w = window.__bq = { ok: new Set(), post: [], upd: [], bad: [3165] };
  window.__bqT = setInterval(() => { for (const k of [...db.keys()]) { const v = db.get(k); if (w.ok.has(k) || !v || v.status !== 'new') continue;
    if (k.includes('/appPurchases/') && v.editOf) { w.ok.add(k); w.upd.push(v); setTimeout(() => { const id = 'pos-' + v.editOf.purchaseId, b = db.get(B + 'posBills/' + id); J.put(B + 'posBills/' + id, { ...b, stamp: b.stamp + 'n', updatedAt: Date.now() }); J.put(k, { ...J.get(k), status: 'done', purchaseId: v.editOf.purchaseId, doneAt: Date.now() }); }, 900); }
    else if (k.includes('/postJobs/')) { w.ok.add(k); const it = v.items[0].purchaseId, bad = w.bad.includes(it); w.post.push(v.op + ' ' + it); setTimeout(() => { J.put(k, { ...J.get(k), status: bad ? 'failed' : 'done', ok: bad ? 0 : 1, errors: bad ? ['POS ne mana kiya'] : [] }); if (!bad) J.put(B + 'blueKhata/pos-' + it, { ...J.get(B + 'blueKhata/pos-' + it), posStatus: v.op === 'post' ? 2 : 1 }); }, 1500); } } }, 100); };
const bad = (m, x) => { throw Error('JAAL: ' + m + ' ' + JSON.stringify(x === undefined ? '' : x)); };
module.exports = ({ click }) => {
  const go = (W, H) => async p => {
    const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), vp0 = p.viewportSize(), wide = W >= 1100, own = await ev(() => window.__JAAL_WHO.role === 'owner');
    const st = () => ev(() => { const q = s => document.querySelector(s), no = q('.pp-posh input[readonly]')?.value || q('.bqk-tot small')?.textContent || ''; return { no: Number(no.replace(/\D/g, '')) || 0, red: document.querySelectorAll('#list .bqk-bad').length, chips: [...document.querySelectorAll('.bqk-bar .bqk-c')].map(x => x.textContent.trim()).join(' | '), strip: q('#bqkStrip')?.innerText.replace(/\s+/g, ' ').trim() || '', go: q('.bqk-go')?.textContent || '', side: document.querySelectorAll('#bqkSide .bqk-r').length, n: new Set([...document.querySelectorAll('#list .pp-line')].map(x => x.dataset.ppLine)).size, ov: document.documentElement.scrollWidth - innerWidth, h: Math.round(q('.bqk-bar')?.offsetHeight || 0) }; });
    const eq = async (m, o) => { const s = await st(); for (const k in o) if (!(o[k] instanceof RegExp ? o[k].test(s[k]) : s[k] === o[k])) bad(m + ' (' + k + ')', s); return s; };
    const pc = () => ev(() => ({ post: window.__bq.post, upd: window.__bq.upd.map(v => v.editOf.purchaseId), chk: [...window.__JAAL.db].filter(([k, v]) => k.includes('/billChecks/') && v).map(([k]) => k.split('pos-')[1]) }));
    const theek = async () => /* har dafa jaldi jaldi teen tap */ { const a = (await st()).no; for (let i = 0; i < 5; i++) { await click('.bqk-go')(p); await w(150); await click('.bqk-go')(p); await w(300); await click('.bqk-go')(p); await w(900); if ((await st()).no !== a) return; } bad('"Theek hai" se agla bill nahi aaya', await st()); };
    await p.setViewportSize({ width: W, height: H }); await ev(SEED); await w(500);
    await click('#saleNav')(p); await w(1500); await click('#purchaseNav')(p); await w(900);
    await ev(() => { const c = document.getElementById('snCard'); try { c && c.hidePopover(); } catch (e) {} const t = () => document.querySelector('[data-pu-tog="pos-3162"]').click(); t(); setTimeout(t, 120); }); await w(3600);
    await eq('bill khula', { no: 3162, red: 2, chips: /2 line dekhein/, go: own ? /Theek hai · Post/ : /Theek hai · Check/, strip: '', ov: 0 });
    if (wide !== !!(await st()).side) bad('PC = list, tang = chip', await st()); if (!wide) await eq('Baqi chip', { chips: /^Baqi \d+/ });
    const why = await ev(() => [...document.querySelectorAll('#list .bqk-why :not(button)>span:first-child, #list div.bqk-why>span')].map(x => x.textContent)); if (!/^Khareed pichhli dafa 118 thi, ab 124\.23\. Wholesale 123, yani ghaata\.$/.test(why[0]) || !/^Wholesale 437, khareed 455 se kam\.$/.test(why[1])) bad('laal line ki wajah', why);
    if (W < 700 && (await st()).h > 46) bad('phone ki patti do line ho gayi', await st());
    /* v2.603.0: phone par 2 patli line fi item — ek screen par kam az kam 8, kuch kata nahi, dabao = ek hi khuli, badla hua hindsa band line mein bhi */
    if (W < 700) {
      const L = () => ev(() => { const f = document.getElementById('actions').getBoundingClientRect().top, a = [...document.querySelectorAll('#list .bqk-cl')]; return { full: a.filter(e => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= f + 1; }).length, cut: [...document.querySelectorAll('#list .bqk-s, #list .bqk-s .z>span, #list .bqk-s .t>*')].filter(e => e.scrollWidth > e.clientWidth + 1).length, two: [...document.querySelectorAll('#list .bqk-s .z')].filter(e => e.offsetHeight > 32).length, open: a.filter(e => e.classList.contains('is-in')).map(e => e.dataset.ppLine).join(), inp: [...document.querySelectorAll('#list .bqk-cl input')].filter(e => e.offsetParent).length }; });
      let x = await L(); if (x.full < 8 || x.cut || x.two || x.open || x.inp) bad('phone par patli line: 8+ poori, kati nahi, sab band', x);
      await click('#list .bqk-s[data-bqk-ln="4"]')(p); await w(300); x = await L(); if (x.open !== '4' || x.inp < 8) bad('dabaya = khuli', x);
      await click('#list .bqk-s[data-bqk-ln="5"]')(p); await w(300); x = await L(); if (x.open !== '5') bad('ek waqt ek khuli', x);
      const o = await ev(() => document.querySelector('#list [data-pp-ctn="5"]').value); await p.fill('#list [data-pp-ctn="5"]', '7'); await w(500); const u = await ev(() => document.querySelector('#list .bqk-s[data-bqk-ln="5"] .t>u').textContent); if (!/^7 ctn/.test(u)) bad('tadad band line mein bhi', u); await p.fill('#list [data-pp-ctn="5"]', o); await w(400);
      await click('#list .bqk-s[data-bqk-ln="5"]')(p); await w(300); x = await L(); if (x.open) bad('dobara dabaya = band', x);
      await click('[data-bqk="nx"]')(p); await w(700); x = await L(); if (x.open !== '1') bad('laal chip = wohi line khuli', x); await ev(() => history.back()); await w(500); x = await L(); if (x.open || !x.full) bad('phone ka back = pehle khuli line band', x);
      for (const i of [11, 8]) { await ev(() => scrollTo(0, 0)); await w(200); await ev(i => { const e = document.querySelector(`#list .bqk-s[data-bqk-ln="${i}"]`), f = document.getElementById('actions').getBoundingClientRect().top; scrollTo(0, scrollY + e.getBoundingClientRect().bottom - f + 4); }, i); await w(200); await click(`#list .bqk-s[data-bqk-ln="${i}"]`)(p); await w(500); const b = await ev(i => { const r = document.querySelector(`#list .bqk-cl[data-pp-line="${i}"]`).getBoundingClientRect(); return [r.top, document.getElementById('actions').getBoundingClientRect().top - r.bottom]; }, i); if (b[0] < 0 || b[1] < -1) bad('neeche wali line khuli to patti ke peeche', [i, b]); }
      await ev(() => window.ntBqClose()); await ev(() => scrollTo(0, 0)); await w(600);
      /* jaldi do tap = item na hate, na band ho (29 Dec: doosra tap khulti line ke ✕ par girta tha) */
      const nL = () => ev(() => document.querySelectorAll('#list .bqk-cl').length), N = await nL();
      for (const fx of [0.5, 0.75, 0.93]) { const r = await ev(() => { const b = document.querySelector('#list .bqk-s[data-bqk-ln="4"]').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }), X = r[0] + r[2] * fx, Y = r[1] + r[3] * 0.75; await p.touchscreen.tap(X, Y); await w(150); await p.touchscreen.tap(X + 4, Y + 5); await w(550); x = await L(); if (await nL() !== N || x.open !== '4') bad('do tap se item hata / line band', [fx, await nL(), x.open]); await ev(() => window.ntBqClose()); await w(550); }
      /* ✕ = 7 second wapas */
      await click('#list .bqk-s[data-bqk-ln="4"]')(p); await w(600); await click('#list .bqk-cl.is-in [data-pp-del]')(p); await w(300); if (await nL() !== N - 1 || !(await ev(() => !!document.getElementById('bqkUndo')))) bad('hataya + wapas ki patti', await nL()); await click('#bqkUndo button')(p); await w(300); if (await nL() !== N) bad('wapas aaya', await nL()); await ev(() => window.ntBqClose()); await w(550);
      /* haath se ghalat rate = pehla Theek hai sirf wahan le jaye */
      await click('#list .bqk-s[data-bqk-ln="3"]')(p); await w(600); const wo = await ev(() => document.querySelector('#list [data-pp-wctn="3"]').value); await p.fill('#list [data-pp-wctn="3"]', '99'); await w(600); await click('.bqk-go')(p); await w(700); if (!/3162/.test(await ev(() => document.querySelector('.bqk-tot small')?.textContent || ''))) bad('badla hua laal rate ek dafa dikhaye baghair chala gaya', 0); await p.fill('#list [data-pp-wctn="3"]', wo); await w(500);
      await ev(() => window.ntBqClose()); await ev(() => scrollTo(0, 0)); await w(300);
    }
    await theek(); await w(300);   // jaldi ke teen tap = sirf EK bill (bin dekha agla post na ho)
    await eq('jaldi ke tap = sirf ek bill', { no: 3163, strip: own ? /Bill 3162 post ho raha hai.*Rok do/ : /1 check/ });
    if (!own) { const r = await pc(); if (r.post.length || r.chk.join() !== '3162') bad('mulazim = sirf check', r); await p.setViewportSize(vp0); await w(300); return; }
    await w(8500); let r = await pc(); if (r.post.join() !== 'post 3162' || r.upd.length || r.chk.join() !== '3162') bad('ek post + check, update nahi', r); await eq('hara', { strip: /✅ 1 post.*3162.*Unpost/ });
    /* tasveer wala bill · list / chip se kholo */
    if (!wide) { await click('[data-bqk="drop"]')(p); await w(1200); } await click('[data-bqk-open="pos-3164"]')(p); await w(1200); await eq('list se khula', { no: 3164 });
    if (!(await ev(() => !!document.querySelector('#bqkPic img, [data-bqk="pic"]')))) bad('bill ki tasveer ka nishan nahi'); if (W < 1560) { await click('[data-bqk="pic"]')(p); await w(500); } if (!(await ev(() => (document.querySelector('#bqkPic img, #bqkPicN img')?.clientWidth || 0) > 60))) bad('bill ki tasveer nahi khuli'); if (process.env.BQSHOT) await p.screenshot({ path: process.env.BQSHOT + W + '-pic.png' });
    if (wide && W < 1560) { if (!(await ev(() => !document.getElementById('bqkSide').offsetWidth && document.getElementById('bqkPic').offsetWidth > 300))) bad('tasveer list ki jagah nahi'); await click('[data-bqk="pic"]')(p); await w(400); if (!(await ev(() => document.getElementById('bqkSide').offsetWidth > 100))) bad('list wapas nahi aayi'); }
    /* rate badla + PC ne post se mana kiya */
    if (!wide) { await click('[data-bqk="drop"]')(p); await w(400); } await click('[data-bqk-open="pos-3165"]')(p); await w(1200); await eq('3165', { no: 3165, red: 2 });
    await ev(() => { const e = document.querySelector('#list [data-pp-wpcs]'); e.value = String(+e.value + 5); e.dispatchEvent(new Event('input', { bubbles: true })); }); await w(500); await theek(); await w(9500);
    r = await pc(); if (r.upd.join() !== '3165' || r.post.join() !== 'post 3162,post 3165' || r.chk.includes('3165')) bad('update phir post; nakaam = check nahi', r); await eq('laal line rehti hai', { strip: /✕ Bill 3165 post nahi hua: POS ne mana kiya.*Kholo.*Dobara/ });
    /* rok do */
    const a = (await st()).no; await theek(); await click('[data-bqk-j="stop"]')(p); await w(1500); await eq('Rok do = wohi bill wapas', { no: a }); await w(5500); r = await pc(); if (r.post.length !== 2) bad('Rok do ke baad bhi post', r);
    /* naya purchase isi screen se + % ke chips */
    if (!wide) { await click('[data-bqk="drop"]')(p); await w(400); } await click('[data-bqk="new"]')(p); await w(1000); await eq('naya purchase khali', { n: 0, go: '' });
    for (const n of ['Mujeeb', 'Colgate']) { await p.fill('#search', n); await w(650); await click('[data-pp-add]')(p); await w(600); } await eq('do items', { n: 2 });
    if (wide) { await ev(() => scrollTo(0, 0)); await click('.bqk-tools [data-pp-wchip="c"]')(p); await w(350); await click('.bqk-tools [data-pp-wset="2"]')(p); await w(350); await click('.bqk-tools [data-pp-xchip="d"]')(p); await w(300); await p.fill('#ppXin', '100'); await click('.bqk-tools [data-pp-xok]')(p); await w(500); const t = await ev(() => document.querySelector('.bqk-tools').innerText.replace(/\s+/g, ' ')); if (!/W Ctn 2%.*W Pcs.*Disc −100.*Mazdoori.*Kiraya/.test(t)) bad('% ke chips', t); }
    else if (!(await ev(() => document.querySelectorAll('#summary [data-pp-xchip]').length === 3))) bad('phone ke chips');
    /* ⋮ se nazara */
    await ev(() => { window.confirm = () => true; }); if (!wide) { await click('[data-bqk="drop"]')(p); await w(400); } await click('[data-bqk-open="pos-3167"]')(p); await w(1300); await eq('bill wapas', { no: 3167 });
    for (const [v, f] of [['v0', s => !s.go], ['v1', s => !!s.go && !s.side && /^Baqi/.test(s.chips)], ['v2', s => !!s.go && !!s.side === wide]]) { await click('[data-bqk="' + v + '"]')(p); await w(700); const s = await st(); if (!f(s)) bad('⋮ ' + v, s); }
    if ((await pc()).post.length !== 2) bad('beech mein koi aur post', await pc()); await ev(() => { clearInterval(window.__bqT); scrollTo(0, 0); });
    await w(200); if (W !== vp0.width) { await p.setViewportSize(vp0); await w(500); } };
  return [
    { k: 'bqtel', t: '⚡ Bill check: sirf bill (phone)', go: go(390, 844), want: /Theek hai/ },
    { k: 'bqpc', t: '⚡ Bill check: list + bill (PC 1366)', go: go(1366, 728), want: /Theek hai/, who: 'pc', pc: 1 },
    { k: 'bqbig', t: '⚡ Bill check: list + bill + tasveer (1900)', go: go(1900, 1010), want: /Theek hai/, who: 'pc', pc: 1 },
    { k: 'bqadha', t: '⚡ Bill check: aadhi khirki (950)', go: go(950, 1010), want: /Theek hai/, who: 'pc', pc: 1 } ];
};
