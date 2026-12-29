/* 🛡 JAAL — v2.609.0 📊 Item Sale + Larka Sale (irep.js / larka.js / rp-nx.js). Har baat asal tap se; ghalti = JAAL: ... */
const bad = (m, x) => { throw Error('JAAL: ' + m + ' ' + JSON.stringify(x === undefined ? '' : x)); };
module.exports = ({ click }) => {
  const kit = (p, root) => { const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
    return { w, ev, tap: async (s, ms = 650) => { const e = await p.$(s); if (!e) bad('button nahi mila', s); await e.click(); await w(ms); },
      txt: s => ev(s => (document.querySelector(s)?.innerText || '').replace(/\s+/g, ' '), s || '#' + root),
      naap: () => ev(r => { const q = s => [...document.querySelectorAll('#' + r + ' ' + s)].filter(e => e.offsetParent); return { poori: q('.rpn-ls>.rpn-r').filter(e => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }).length, kati: q('.rpn-l1,.rpn-l2:not(:has(.tr)),.rpn-bar,.rpn-kv b,.rpn-br,.irs').filter(e => e.scrollWidth > e.clientWidth + 1).concat(q('button').filter(e => e.clientHeight && e.scrollHeight > e.clientHeight + 3)).slice(0, 4).map(e => e.innerText.slice(0, 60)) }; }, root),
      print: () => ev(() => document.querySelector('#printArea').innerText.replace(/\s+/g, ' ')), shut: async () => { await ev(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); await w(450); } }; };
  const phone = p => p.viewportSize().width < 700;
  return [
    { k: 'irepx', t: 'Item Sale: 10+ item, khuli line, report, order 30 din', who: 'owner', pc: 1, want: '#irRoot .rpn-r', go: async p => {
      await click('#irepNav')(p); const K = kit(p, 'irRoot'), { w, ev, tap } = K; await w(2000); await ev(() => document.getElementById('snCard')?.remove());
      let n = await K.naap(); if (phone(p) && n.poori < 10) bad('phone par 10 poori item chahiye', n); if (n.kati.length) bad('kati hui likhai', n.kati);
      if (/stock aa raha/i.test(await K.txt())) bad('stock khud nahi aaya');
      await tap('#irRoot .rpn-ls .rpn-h'); if (!/Kis bill mein bika/.test(await K.txt('#irRoot .rpn-r.is-in'))) bad('line khul kar tafseel nahi'); n = await K.naap(); if (n.kati.length) bad('khuli line kati', n.kati);
      if (phone(p)) { await p.goBack(); await w(500); if (await ev(() => !!document.querySelector('#irRoot .rpn-r.is-in') || !document.querySelector('#irRoot'))) bad('back = sirf khuli line band'); }
      /* kis bill mein bika: ek din saaf likha, pichhla din */
      await ev(() => { if (!document.querySelector('.rpn-r.is-in')) document.querySelector('#irRoot .rpn-ls .rpn-h').click(); }); await w(600); await ev(() => document.querySelector('.rpn-ox [data-ir-bill]').click()); await w(1500);
      const bw = await K.txt('#irBw'); if (!/Sirf is din ke: \d+ bill/.test(bw) || !/26 Dec/.test(bw)) bad('kis bill mein: din aur bill saaf nahi', bw.slice(0, 200)); await tap('#irBw .rpn-ls .rpn-h'); if (!/ x /.test(await K.txt('#irBw .rpn-ox'))) bad('bill dabane par us ki items nahi'); await tap('#irBw [data-ir-bwd]:not([disabled])', 1200); if (/26 Dec/.test(await K.txt('#irBw'))) bad('pichhla din nahi khula'); await K.shut();
      for (const k of ['nafa', 'bills', 'comm', 'trend', 'pattern', 'stock', 'godam', 'supall']) { await ev(k => document.querySelector('#irMn [data-ir-rep="' + k + '"]').click(), k); await w(650); if (!(await ev(() => document.querySelector('.rpn-bb') && document.querySelector('#irBody').innerText.trim().length > 30))) bad('report khali', k); n = await K.naap(); if (n.kati.length) bad('kati: ' + k, n.kati); }
      /* order tareekh se nahi badalta */
      const od = async () => { await ev(() => { if (!document.querySelector('.rpn-r.is-in')) [...document.querySelectorAll('.rpn-ls .rpn-h')].find(b => /Sultan/.test(b.innerText)).click(); }); await w(600); return ev(() => (document.querySelector('.rpn-ox').innerText.match(/order [\d,]+ \w+/g) || []).join()); };
      const a = await od(); await tap('[data-rp-dt]'); await tap('[data-rp-per="kal"]', 900); const b = await od(); if (!a || a !== b) bad('order tareekh ke saath badal gaya', [a, b]);
      await ev(() => document.querySelector('[data-ir-sapdf]').click()); await w(1100); const t = await K.print(); if (!/Order/.test(t) || /nafa|khareed|Godam/i.test(t)) bad('supplier ki PDF mein sirf item + order', t.slice(0, 300)); await K.shut();
      /* bills ki khirki: nayi tareekh = nayi list, talash ka jor sirf mile hue bills ka */
      await ev(() => document.querySelector('#irMn [data-ir-rep="bills"]').click()); await w(700); await tap('[data-rp-dt]'); await tap('[data-rp-per="mon"]', 900); await tap('[data-ir-nd="all"]', 900); const s1 = await K.txt('#irNb .rpn-n'); await p.fill('[data-ir-nbq]', 'ahmed'); await w(600); const s2 = await K.txt('#irNb .rpn-n'); if (s1.split('sale')[1] === s2.split('sale')[1]) bad('talash ke baad bhi raqam sab bills ki', [s1, s2]); await K.shut();
      await tap('[data-rp-dt]'); await tap('[data-rp-per="kal"]', 900); await tap('[data-ir-nd="all"]', 900); const s3 = await K.txt('#irNb .rpn-n'); if (!/25 Dec/.test(s3) || await ev(() => document.querySelector('[data-ir-nbq]').value)) bad('khirki mein purani tareekh / talash', s3); await K.shut();
      /* app ka render: khuli report wahin */
      const s0 = await K.txt('.rpn-bb'); await ev(() => { const D = window.__JAAL.db, k = [...D.keys()].find(k => /blueKhata\//.test(k) && D.get(k).type === 'entry'); D.set(k, { ...D.get(k), note: 'badla', rev: (D.get(k).rev || 0) + 1 }); }); await w(900); if (await K.txt('.rpn-bb') !== s0) bad('app ke render ne report band kar di', s0);
      if (phone(p)) { for (let i = 0; i < 3 && await ev(() => !!document.querySelector('.rpn-bb')); i++) { await p.goBack(); await w(500); } if (await ev(() => !document.querySelector('#irRoot') || !!document.querySelector('.rpn-bb'))) bad('back = report se items par'); } else await tap('.rpn-bb [data-ir-rep="items"]', 700);
    } },
    { k: 'irepold', t: 'Item Sale: PC ka data purana = Rs 0 nahi, saaf baat', who: 'owner', want: /PC se abhi report nahi aayi/, go: async p => {
      await p.evaluate(() => { const D = window.__JAAL.db, f = k => [...D.keys()].find(x => x.endsWith('/posStats/' + k)), t = f('irep-today'), o = D.get(t); D.delete(f('irep-meta')); D.set(t, { ...o, at: o.at - 12 * 3600000, day: '2026-12-25' }); });
      await click('#irepNav')(p); await p.waitForTimeout(2000); const t = await p.evaluate(() => document.querySelector('#irRoot').innerText); if (/Rs\s*0|ruka|rukaa/i.test(t)) bad('jhooti raqam ya ilzam', t.slice(0, 200));
    } },
    { k: 'irepkal', t: 'Item Sale: kal chuni hui tareekh aaj nahi rehti', who: 'owner', want: /Is mahina/, go: async p => {
      await p.evaluate(() => localStorage.setItem('sam-rp-item', JSON.stringify({ k: 'c', mon: '', from: '2026-12-14', to: '2026-12-14', day: '2026-12-25', lf: '2026-12-14', lt: '2026-12-14' })));
      await p.reload(); await p.waitForTimeout(3500); await click('#irepNav')(p); await p.waitForTimeout(1800); const f = () => p.evaluate(() => document.querySelector('[data-rp-dt]').innerText), t = await f(); if (!/Is mahina/.test(t)) bad('purani tareekh lagi reh gayi', t);
      await p.evaluate(() => localStorage.setItem('sam-rp-item', JSON.stringify({ k: 'p3', mon: '2026-11', from: '', to: '', day: '2026-11-30', lf: '', lt: '' }))); await p.reload(); await p.waitForTimeout(3500); await click('#irepNav')(p); await p.waitForTimeout(1500); const t2 = await f(); if (!/Is mahina/.test(t2)) bad('pichhle mahine ka hissa lagi reh gaya', t2);
    } },
    { k: 'larkax', t: 'Larka Sale: 10+ line, ek ki PDF mein doosre nahi, bills', who: 'owner', pc: 1, want: '#lkRoot .rpn-r', go: async p => {
      await click('#larkaNav')(p); const K = kit(p, 'lkRoot'), { w, ev, tap } = K; await w(1500); await ev(() => document.getElementById('snCard')?.remove());
      let n = await K.naap(); if (phone(p) && n.poori < 10) bad('phone par 10 poori line chahiye', n); if (n.kati.length) bad('kati hui likhai', n.kati); if (!/% upar/.test(await K.txt())) bad('% upar nahi likha');
      await tap('#lkRoot .rpn-h'); await tap('#lkRoot .rpn-ox [data-lk-pdf]', 1100); const t = await K.print(); if (!/Namoona Paanch/.test(t) || /Namoona (Ek|Do|Teen)/.test(t)) bad('ek larke ki PDF mein doosron ke naam / raqam', t.slice(0, 300)); await K.shut();
      await tap('#lkRoot .rpn-ox [data-lk-bills]', 1200); if (!/bill/i.test(await K.txt('#dialogBody'))) bad('bills nahi khule'); await tap('#dialogBody .rpn-h', 1200); if (phone(p)) { await p.goBack(); await w(500); } else await K.shut();
      if (!(await ev(() => !!document.querySelector('#lkRoot')))) bad('back se poori screen band'); if (await ev(() => document.querySelector('#dialog').open)) bad('bills ki khirki band nahi hui');
    } },
  ];
};
