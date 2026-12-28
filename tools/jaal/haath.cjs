#!/usr/bin/env node
/* ✋ HAATH — asal app ko naqli data par INSAAN ki tarah chalao (28 Dec 2026, `insaan` agent ke liye).
   run.cjs "kharab hua ya nahi" dekhta hai. Yeh dekhta hai "aadmi yahan apna kaam kar sakta hai ya nahi": asal tap (upar koi cheez ho to tap nahi lagta),
   har qadam ke baad kya khula · kya paigham aaya · kya save hua, aur screen par kaun kaun se button hain.

   node tools/jaal/haath.cjs [--who owner|staff|pc] [--purana <commit>] [--out <folder>] <qadam> <qadam> …

   QADAM   khol:dailyNav            ☰ ka button (id)
           dabao:<css>              asal tap         ·  dabao:=Save          likhai se dhoond kar tap ("=" ke baad wali likhai)
           likho:<css>=<qeemat>     khane mein likho ·  key:Enter            keyboard
           menu                     upar wala ⋮      ·  piche                phone ka back
           khisko:600 | neeche | upar                ·  ruko:800             (ms)
           chips                    is screen ke SAARE button / khane (naap, naam, selector; ⋮ wale alag)
           likhai                   screen par jo likha hai              ·  tasveer:<naam>   screenshot
           data:<collection>/<id>   naqli database se ek record          ·  js:<expression>
   --purana: wohi qadam us commit ki app par (screen badalne se PEHLE wali) — naye layout mein kya gum hua, dono ke `chips` mila kar dekho.
   Misaal: node tools/jaal/haath.cjs khol:saleNav chips "likho:#search=lux" ruko:700 chips tasveer:lux
   Hadd: asal data / PC / POS / printer / rules yahan nahi — "save hua" ka matlab sirf app ne likh diya. */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');

const BTN = 'button,a[href],input:not([type=hidden]),select,textarea,summary,label[for],[role=button],[role=option],[role=tab],[contenteditable=true]';

/* page ke andar: sab dabne wali cheezein */
const chipsIn = ([BTN]) => {
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && +c.opacity > .05 && (!e.checkVisibility || e.checkVisibility()); };
  const top = [...document.querySelectorAll('dialog[open]')].filter(vis).pop();
  const sheet = [...document.querySelectorAll('.mn-sheet')].filter(vis).pop();
  const root = sheet || top || document.body, vh = innerHeight;
  const sel = e => { if (e.id) return '#' + e.id; const d = [...e.attributes].find(a => a.name.startsWith('data-') && !/^data-(mn|haath)/.test(a.name)) || [...e.attributes].find(a => a.name.startsWith('data-') && a.name !== 'data-haath');
    if (d) return '[' + d.name + (d.value && d.value.length < 40 ? '="' + d.value.replace(/"/g, '\\"') + '"' : '') + ']'; return e.tagName.toLowerCase() + (e.classList[0] ? '.' + e.classList[0] : ''); };
  const name = e => ((e.innerText || '').trim() || e.getAttribute('aria-label') || e.title || e.placeholder || e.value || e.name || '').replace(/\s+/g, ' ').slice(0, 70);
  const all = [...root.querySelectorAll(BTN + ',[data-party],[class*="-r"],[class*="row"],[class*="chip"]')].filter(e => e.matches(BTN) || (getComputedStyle(e).cursor === 'pointer' && !e.parentElement.closest(BTN)));
  const seen = new Set(), out = [], menu = [];
  for (const e of all) {
    if (seen.has(e) || (!e.matches(BTN) && e.querySelector(BTN) && [...seen].some(x => e.contains(x)))) continue; seen.add(e);
    if (e.matches('[data-mn]') && !vis(e)) { if (!e.closest('[hidden]') && !e.disabled) menu.push((e.dataset.mnT || name(e)) + '  ' + sel(e)); continue; }
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, on = cy > 0 && cy < vh && cx > 0 && cx < innerWidth;
    let cover = ''; if (on) { const t = document.elementFromPoint(cx, cy); if (t && t !== e && !e.contains(t) && !t.contains(e) && !(t.closest('label') && t.closest('label').contains(e))) cover = ' ⚠ DHAKA HUA: ' + sel(t.closest('[id],[class]') || t); }
    const inp = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) ? ' [' + (e.type || e.tagName.toLowerCase()) + (e.value ? ' = ' + String(e.value).slice(0, 24) : '') + ']' : '';
    out.push({ at: Math.round(r.top), s: (on ? '' : '(scroll) ') + (name(e) || '—') + inp + '  ' + sel(e) + '  ' + Math.round(r.width) + 'x' + Math.round(r.height) + (e.disabled ? ' BAND' : '') + (Math.min(r.width, r.height) < 26 && !/checkbox|radio/.test(e.type || '') ? ' ⚠ chhota' : '') + cover });
  }
  out.sort((a, b) => a.at - b.at);
  const cnt = {}; const lines = []; for (const o of out) { const k = o.s.replace(/="[^"]*"/, '=…').replace(/\d+/g, '#'); cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] <= 2) lines.push(o.s); else if (cnt[k] === 3) lines.push('   … aise aur bhi'); }
  return { kahan: sheet ? '⋮ menu' : top ? 'khirki #' + (top.id || '?') : 'screen', lines, menu };
};
const haalIn = n => { const J = globalThis.__JAAL || {}, t = document.getElementById('toast'); const vis = e => e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05;
  return { t: (document.getElementById('title') || {}).innerText || '', d: [...document.querySelectorAll('dialog[open]')].map(d => '#' + (d.id || '?')).join(' '), toast: vis(t) ? t.innerText.trim().slice(0, 200) : '', w: (J.writes || []).slice(n).map(x => x[0] + ' ' + x[1].replace(/^businesses\/[^/]+\//, '')).filter(x => !/malikDevs|bankSms\/_|staffDevices/.test(x)), n: (J.writes || []).length }; };

module.exports = () => [{ k: 'haath', t: 'Haath se', go: async p => {
  const Q = JSON.parse(process.env.HAATH_Q || '[]'), OUT = process.env.HAATH_OUT, log = []; const say = x => { log.push(x); fs.writeFileSync(path.join(OUT, 'haath.txt'), log.join('\n') + '\n'); };
  p.on('dialog', d => say('      💬 sawal (khud "haan" kaha): ' + d.message().replace(/\s+/g, ' ').slice(0, 260)));
  p.on('pageerror', e => say('      ❌ JS ghalti: ' + String(e.message || e).slice(0, 200)));
  /* 😴 'Sona hai?' card (malik ne maanga, 10 s) baar baar upar na aaye */
  await p.addStyleTag({ content: '#snCard{display:none!important}' }).catch(() => {});
  let n = (await p.evaluate(haalIn, 0)).n, was = '', k = 0; const touch = await p.evaluate(() => navigator.maxTouchPoints > 0);
  const mark = async s => { await p.evaluate(() => document.querySelectorAll('[data-haath]').forEach(e => e.removeAttribute('data-haath')));
    return p.evaluate(([s, BTN]) => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && (!e.checkVisibility || e.checkVisibility()); };
      const dl = [...document.querySelectorAll('dialog[open]')].filter(vis).pop(), sh = [...document.querySelectorAll('.mn-sheet')].filter(vis).pop(), root = sh || dl || document; let e;
      if (s.startsWith('=')) { const q = s.slice(1).toLowerCase(), hit = [...root.querySelectorAll('*')].filter(x => vis(x) && (x.innerText || x.value || x.getAttribute('aria-label') || '').replace(/\s+/g, ' ').toLowerCase().includes(q)); const leaf = hit.filter(x => !hit.some(y => y !== x && x.contains(y))), tx = x => (x.innerText || x.value || '').replace(/\s+/g, ' ').trim().toLowerCase(), on = x => { const r = x.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
        /* pehle: nazar aane wali aur poori likhai wali; ☰ ki chhupi patti ya lambi likhai aakhir mein */
        leaf.sort((x, y) => (on(y) - on(x)) || (!!y.closest(BTN) - !!x.closest(BTN)) || (tx(x).length - tx(y).length)); e = leaf[0]; if (e) e = e.closest(BTN + ',[data-party]') || e; }
      else e = [...root.querySelectorAll(s)].find(vis) || [...document.querySelectorAll(s)].find(vis) || document.querySelector(s);
      if (!e) return ''; e.setAttribute('data-haath', '1'); return vis(e) ? 'ok' : 'chhupa'; }, [s, BTN]); };
  const after = async ms => { await p.waitForTimeout(ms); const h = await p.evaluate(haalIn, n); const now = h.t + ' | ' + h.d; if (now !== was) say('      → ' + h.t.replace(/\s+/g, ' ') + (h.d ? '  · khirki ' + h.d : '')); was = now; if (h.toast) say('      🔔 ' + h.toast.replace(/\s+/g, ' ')); if (h.w.length) say('      💾 ' + h.w.slice(0, 12).join(' · ') + (h.w.length > 12 ? ' …' : '')); n = h.n; };
  for (const q of Q) {
    const i = q.indexOf(':'), op = i < 0 ? q : q.slice(0, i), a = i < 0 ? '' : q.slice(i + 1); say('▶ ' + q);
    try {
      if (op === 'khol') { const r = await p.evaluate(id => { const e = document.getElementById(id); if (!e) return 'nahi mila'; if (e.hidden) return 'is login ko nahi dikhta'; e.click(); return ''; }, a); if (r) say('      ❌ #' + a + ' ' + r); await after(1500); }
      else if (op === 'dabao') { const m = await mark(a); if (!m) say('      ❌ nahi mila'); else if (m === 'chhupa') say('      ❌ hai magar nazar nahi aata (⋮ ke andar? pehle `menu`)'); else { const L = p.locator('[data-haath="1"]').first(); try { await (touch ? L.tap({ timeout: 2500 }) : L.click({ timeout: 2500 })); } catch (e) { const x = String(e.message).match(/<[^\n]*intercepts pointer events/); say('      ❌ tap nahi laga: ' + (x ? x[0].slice(0, 160) : String(e.message).split('\n')[0].slice(0, 160))); } } await after(700); }
      else if (op === 'likho') { const j = a.lastIndexOf('='), s = a.slice(0, j), v = a.slice(j + 1), m = await mark(s); if (m !== 'ok') say('      ❌ khana ' + (m || 'nahi mila')); else { const L = p.locator('[data-haath="1"]').first(); await L.fill(v, { timeout: 2500 }); } await after(450); }
      else if (op === 'key') { await p.keyboard.press(a); await after(600); }
      else if (op === 'menu') { const r = await p.evaluate(() => { const e = [...(d => d.length ? d[d.length - 1].querySelectorAll('#dlgMn,.sk-lb,[data-mn-open]') : document.querySelectorAll('#settings'))([...document.querySelectorAll('dialog[open]')])].find(x => x.getBoundingClientRect().width > 0); if (!e) return 0; e.click(); return 1; }); if (!r) say('      ❌ ⋮ nahi mila (selector: haath.cjs `menu`)'); await after(700); }
      else if (op === 'piche') { await p.evaluate(() => history.back()); await after(900); }
      else if (op === 'khisko') { await p.evaluate(v => { const dl = [...document.querySelectorAll('dialog[open]')].pop(); let t = dl && [dl, ...dl.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)); const y = v === 'neeche' ? 1e7 : v === 'upar' ? -1e7 : +v || 0; (t || window).scrollBy(0, y); }, a); await after(350); }
      else if (op === 'ruko') await after(+a || 500);
      else if (op === 'chips') { const r = await p.evaluate(chipsIn, [BTN]); say('      [' + r.kahan + '] ' + r.lines.length + ' lines'); r.lines.forEach(x => say('      · ' + x)); if (r.menu.length) { say('      ⋮ ke andar:'); r.menu.forEach(x => say('      ⋮ ' + x)); } }
      else if (op === 'likhai') { const t = await p.evaluate(() => { const dl = [...document.querySelectorAll('dialog[open]')].pop(); return ((dl || document.querySelector('main')).innerText || '').replace(/\n\s*\n+/g, '\n').trim(); }); say(t.slice(0, 6000).split('\n').map(x => '      | ' + x).join('\n')); }
      else if (op === 'tasveer') { const f = path.join(OUT, (a || 'qadam' + (++k)).replace(/[^\w-]/g, '_') + '.png'); await p.screenshot({ path: f }); say('      🖼 ' + f); }
      else if (op === 'data') { const d = await p.evaluate(x => { const v = globalThis.__JAAL.get('businesses/noor-traders/' + x); return v === undefined ? 'nahi hai' : JSON.stringify(v, (k, y) => y && y.u instanceof Uint8Array ? 'Bytes(' + y.u.length + ')' : y); }, a); say('      ' + String(d).slice(0, 1500)); }
      else if (op === 'js') { say('      = ' + String(JSON.stringify(await p.evaluate(a))).slice(0, 3000)); await after(300); }
      else say('      ❌ anjaan qadam');
    } catch (e) { say('      ❌ ' + String(e.message || e).split('\n')[0].slice(0, 220)); }
  }
  p.__haath = log; }, want: undefined, pc: 1 }];

if (require.main === module) {
  const A = process.argv.slice(2), opt = {}, Q = []; for (let i = 0; i < A.length; i++) { if (/^--(who|purana|out)$/.test(A[i])) opt[A[i].slice(2)] = A[++i]; else if (A[i] === '--help' || A[i] === '-h') { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(0); } else Q.push(A[i]); }
  if (!Q.length) { console.log('Qadam do. Madad: node tools/jaal/haath.cjs --help'); process.exit(2); }
  let R = path.resolve(__dirname, '..', '..'); const OUT = path.resolve(opt.out || fs.mkdtempSync(path.join(os.tmpdir(), 'haath-'))); fs.mkdirSync(OUT, { recursive: true });
  if (opt.purana) { const W = path.join(os.tmpdir(), 'haath-purana-' + opt.purana.replace(/\W/g, '')); if (!fs.existsSync(path.join(W, 'index.html'))) { fs.mkdirSync(W, { recursive: true }); const r = spawnSync('bash', ['-c', 'git -C "$1" archive "$2" | tar -x -C "$3"', '_', R, opt.purana, W], { encoding: 'utf8' }); if (!fs.existsSync(path.join(W, 'index.html'))) { console.log('❌ purana version nahi nikla: ' + (r.stderr || '')); process.exit(2); } }
    /* naqli Firebase + data hamesha AAJ ke jaal se: dono version ek hi data par */
    fs.cpSync(__dirname, path.join(W, 'tools', 'jaal'), { recursive: true }); R = W; }
  const f = path.join(OUT, 'haath.txt'); try { fs.unlinkSync(f); } catch { }
  const r = spawnSync(process.execPath, [path.join(R, 'tools', 'jaal', 'run.cjs'), '--only', 'haath', '--who', opt.who || 'owner', '--out', path.join(OUT, 'jaal')], { encoding: 'utf8', env: { ...process.env, JAAL_EXTRA: __filename, HAATH_Q: JSON.stringify(Q), HAATH_OUT: OUT }, timeout: 280000 });
  console.log(fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '❌ kuch nahi chala\n' + (r.stdout || '').slice(-1500) + (r.stderr || '').slice(-800));
  const bad = ((r.stdout || '').match(/^❌[^\n]*/gm) || []).join('\n'); if (bad) console.log('Jaal bhi bola: ' + bad.slice(0, 600)); console.log('Folder: ' + OUT);
}
