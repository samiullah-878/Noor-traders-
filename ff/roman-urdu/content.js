// Roman Urdu tarjuma v1.0 (Noor Traders) — page ki likhai USI JAGAH Roman Urdu mein; chip: Roman Urdu | Asal.
// Pehle screen par nazar aata hissa, phir neeche (scroll par aur). AI sirf background.js (Gemini) mein.
(() => {
  'use strict';
  if (window.__ntRu || window.top !== window) return;
  window.__ntRu = 1;
  const B = typeof browser !== 'undefined' ? browser : chrome;
  if (/(^|\.)samiullah-878\.github\.io$/i.test(location.hostname)) return; // apni Blue Khata app nahi

  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE',
    'KBD', 'SAMP', 'VAR', 'SVG', 'MATH', 'IFRAME', 'CANVAS', 'TEMPLATE', 'NT-RU']);
  const LETTER = /\p{L}/u;
  const REC = new Map();      // text node -> { o: asal, t: tarjuma }
  const PH = new Map();       // input -> { o, t } (placeholder)
  let skipC = new WeakMap();
  let mode = 'off';           // off | ru | asal
  let running = false, again = false, waitT = 0;
  let cfg = { auto: false, chip: true };
  const st = { done: 0, err: '', code: '', hide: false };

  // ---------- chip (apna shadow DOM — page ka CSS nahi chhoota) ----------
  const host = document.createElement('nt-ru');
  host.style.cssText = 'all:initial;position:fixed;right:10px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:2147483647;display:block';
  const sh = host.attachShadow({ mode: 'closed' });
  sh.innerHTML = `<style>
    :host{all:initial}
    .w{font:500 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;align-items:center;gap:6px;-webkit-tap-highlight-color:transparent}
    button{font:inherit;border:0;cursor:pointer;color:#fff;white-space:nowrap}
    .one{height:38px;padding:0 15px;border-radius:999px;background:linear-gradient(180deg,#3b82f6,#1d4ed8);border:1px solid rgba(255,255,255,.28);box-shadow:0 4px 14px rgba(29,78,216,.38)}
    .seg{display:flex;height:38px;padding:3px;border-radius:999px;background:rgba(15,23,42,.9);border:1px solid rgba(255,255,255,.16);box-shadow:0 4px 14px rgba(0,0,0,.3)}
    .seg button{height:30px;padding:0 13px;border-radius:999px;background:transparent;color:#cbd5e1}
    .seg button.is-in{background:linear-gradient(180deg,#3b82f6,#1d4ed8);color:#fff}
    .x{width:30px;height:30px;border-radius:999px;background:rgba(15,23,42,.78);color:#e2e8f0;font-size:15px;border:1px solid rgba(255,255,255,.18)}
    .busy{height:38px;padding:0 15px;border-radius:999px;background:rgba(15,23,42,.9);color:#fde68a;border:1px solid rgba(255,255,255,.16);display:flex;align-items:center;white-space:nowrap}
    .err{height:auto;min-height:38px;max-width:78vw;padding:7px 14px;border-radius:19px;background:linear-gradient(180deg,#ef4444,#b91c1c);white-space:normal;text-align:left;line-height:1.3}
  </style><div class="w"></div>`;
  const W = sh.querySelector('.w');

  function paint() {
    if (st.hide || (!cfg.chip && mode === 'off' && !st.err)) { host.remove(); return; }
    if (!host.isConnected && document.documentElement) document.documentElement.appendChild(host);
    const k = [];
    if (st.err) k.push(mk('button', 'err', '✕ ' + st.err, 'err'), mk('button', 'x', '×', 'hide'));
    else if (running && mode === 'ru') k.push(mk('div', 'busy', '⏳ Roman Urdu… ' + (st.done || '')));
    else if (mode === 'off') k.push(mk('button', 'one', '🌐 Urdu', 'ru'));
    else {
      const sg = mk('div', 'seg');
      sg.append(mk('button', mode === 'ru' ? 'is-in' : '', 'Roman Urdu', 'ru'), mk('button', mode === 'asal' ? 'is-in' : '', 'Asal', 'asal'));
      k.push(sg, mk('button', 'x', '×', 'hide'));
    }
    W.replaceChildren(...k);
  }
  function mk(tag, cls, txt, a) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    if (a) e.setAttribute('data-a', a);
    return e;
  }
  W.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    e.stopPropagation();
    const a = b.getAttribute('data-a');
    if (a === 'ru') start();
    else if (a === 'asal') asal();
    else if (a === 'hide') { st.hide = true; st.err = ''; paint(); }
    else if (a === 'err') {
      if (st.code === 'nokey' || st.code === 'key' || st.code === 'pay') B.runtime.sendMessage({ a: 'opt' }).catch(() => {});
      else { st.err = ''; start(); }
    }
  });

  // ---------- likhai jama karo ----------
  function skipEl(el) {
    if (skipC.has(el)) return skipC.get(el);
    let r = false;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      if (SKIP.has(p.tagName) || p.isContentEditable || p.getAttribute('translate') === 'no' || (p.classList && p.classList.contains('notranslate'))) { r = true; break; }
    }
    skipC.set(el, r);
    return r;
  }
  function inRange(top, H) { return top > -H * 0.6 && top < H * 2.6; }

  function collect() {
    const out = [];
    if (!document.body) return out;
    const H = window.innerHeight || 800;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const v = n.nodeValue;
      if (!v || v.length < 2 || !LETTER.test(v)) continue;
      const r = REC.get(n);
      if (r) {
        if (v === r.t || r.p) continue;
        if (v === r.o) { n.nodeValue = r.t; continue; } // site ne asal wapas likha — pehla tarjuma
        REC.delete(n);
      }
      const el = n.parentElement;
      if (!el || skipEl(el)) continue;
      const core = v.trim();
      if (core.length < 2 || core.length > 1500) continue;
      const rc = el.getBoundingClientRect();
      if (!rc.width && !rc.height) continue;            // chhupi hui
      if (!inRange(rc.top, H)) continue;                // door wala hissa scroll par
      out.push({ n, v, core, top: rc.top });
    }
    for (const el of document.querySelectorAll('input[placeholder],textarea[placeholder]')) {
      const v = el.getAttribute('placeholder') || '';
      const r = PH.get(el);
      if (r && (v === r.t || r.p)) continue;
      if (!LETTER.test(v) || v.trim().length < 2) continue;
      const rc = el.getBoundingClientRect();
      if ((!rc.width && !rc.height) || !inRange(rc.top, H)) continue;
      out.push({ el, v, core: v.trim(), top: rc.top });
    }
    // pehle screen par nazar aata, phir neeche, phir upar
    const rank = it => (it.top >= -40 && it.top < H ? it.top : it.top >= H ? 100000 + it.top : 200000 - it.top);
    out.sort((a, b) => rank(a) - rank(b));
    return out;
  }

  function batches(items) {
    const res = []; let cur = [], seen = new Map(), chars = 0;
    for (const it of items) {
      if (!seen.has(it.core)) {
        if (cur.length && (seen.size >= 40 || chars + it.core.length > 2600)) { res.push({ items: cur, cores: [...seen.keys()] }); cur = []; seen = new Map(); chars = 0; }
        seen.set(it.core, 1); chars += it.core.length;
      }
      cur.push(it);
    }
    if (cur.length) res.push({ items: cur, cores: [...seen.keys()] });
    return res;
  }

  function apply(it, t) {
    const m = it.v.match(/^(\s*)[\s\S]*?(\s*)$/);
    const nv = (m ? m[1] : '') + t + (m ? m[2] : '');
    if (it.n) {
      if (!it.n.isConnected || it.n.nodeValue !== it.v) { REC.delete(it.n); return; }
      REC.set(it.n, { o: it.v, t: nv });
      it.n.nodeValue = nv;
    } else if (it.el) {
      if (it.el.getAttribute('placeholder') !== it.v) { PH.delete(it.el); return; }
      PH.set(it.el, { o: it.v, t: nv });
      it.el.setAttribute('placeholder', nv);
    }
  }

  async function run() {
    if (mode !== 'ru') return;
    if (running) { again = true; return; }
    running = true; paint();
    try {
      do {
        again = false;
        const all = batches(collect());
        if (!all.length) break;
        for (const bt of all) {
          if (mode !== 'ru') return;
          for (const it of bt.items) { if (it.n) REC.set(it.n, { o: it.v, t: null, p: 1 }); else PH.set(it.el, { o: it.v, t: null, p: 1 }); }
          let res;
          try { res = await B.runtime.sendMessage({ a: 'tr', items: bt.cores }); }
          catch (e) { res = { err: 'x', msg: 'Add-on ka andar wala hissa chup — page dobara kholein' }; }
          for (const it of bt.items) { const mp = it.n ? REC : PH; const k = it.n || it.el; const r = mp.get(k); if (r && r.p) mp.delete(k); }
          if (!res || res.err || !Array.isArray(res.tr)) {
            st.err = (res && res.msg) || 'Tarjuma nahi hua'; st.code = (res && res.err) || 'x';
            if (st.code === 'wait' || st.code === 'net') { clearTimeout(waitT); waitT = setTimeout(() => { if (mode === 'ru') { st.err = ''; run(); } }, 65000); }
            return;
          }
          const map = new Map(bt.cores.map((c, i) => [c, res.tr[i]]));
          if (mode !== 'ru') return;
          for (const it of bt.items) { const t = map.get(it.core); if (typeof t === 'string' && t) apply(it, t); }
          st.done += bt.cores.length; st.err = '';
          paint();
        }
      } while (again && mode === 'ru');
    } finally { running = false; paint(); }
  }

  function start() {
    st.hide = false; st.err = '';
    if (mode === 'asal') {
      for (const [n, r] of REC) if (r.t && n.isConnected && n.nodeValue === r.o) n.nodeValue = r.t;
      for (const [el, r] of PH) if (r.t && el.getAttribute('placeholder') === r.o) el.setAttribute('placeholder', r.t);
    }
    mode = 'ru'; watch(true); paint(); run();
  }
  function asal() {
    mode = 'asal'; watch(false);
    for (const [n, r] of REC) if (r.t && n.isConnected && n.nodeValue === r.t) n.nodeValue = r.o;
    for (const [el, r] of PH) if (r.t && el.getAttribute('placeholder') === r.t) el.setAttribute('placeholder', r.o);
    paint();
  }

  // ---------- page badle / scroll = baqi hissa ----------
  let mo = null, deb = 0;
  function soon(ms) { clearTimeout(deb); deb = setTimeout(() => { skipC = new WeakMap(); run(); }, ms); }
  function onScroll() { if (mode === 'ru') soon(600); }
  function onClick(e) { if (mode === 'ru' && !e.composedPath().includes(host)) soon(900); }
  function watch(on) {
    if (on && !mo) {
      mo = new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.type === 'characterData') { const r = REC.get(m.target); if (r && m.target.nodeValue === r.t) continue; }
          if (m.target === host || host.contains(m.target)) continue;
          soon(900); return;
        }
      });
      mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('click', onClick, true);
    } else if (!on && mo) {
      mo.disconnect(); mo = null;
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
    }
  }

  // ---------- menu (popup) se hukum ----------
  B.runtime.onMessage.addListener((m) => {
    if (!m || typeof m !== 'object') return undefined;
    if (m.a === 'ru') { start(); return Promise.resolve({ ok: true }); }
    if (m.a === 'asal') { asal(); return Promise.resolve({ ok: true }); }
    if (m.a === 'show') { st.hide = false; paint(); return Promise.resolve({ ok: true }); }
    if (m.a === 'st') return Promise.resolve({ mode, done: st.done, err: st.err });
    return undefined;
  });

  B.storage.local.get(['auto', 'chip']).then((s) => {
    cfg.auto = !!(s && s.auto);
    cfg.chip = !(s && s.chip === false);
    if (cfg.auto) start(); else paint();
  }).catch(() => paint());
  if (B.storage.onChanged) B.storage.onChanged.addListener((c) => {
    if (c.chip) { cfg.chip = c.chip.newValue !== false; paint(); }
    if (c.auto) cfg.auto = !!c.auto.newValue;
  });
})();
