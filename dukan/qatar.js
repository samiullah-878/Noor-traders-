// qatar.js — v2.526.0 (17 Dec 2026): 🛒 QATAR — website ka naya (default) nazara
//   v2.526.0 (malik: 'kisi bhi item par click se basket mein aa jaye · Pao / Aadha kilo / kisi aur hisab par click = basket' + 'upar neeche wala function band'):
//     saamne wale item par tap = 1 adad counter par (bari khirki tap par NAHI) · tadad ke chip par tap = wohi tadad chuni + 1 adad counter par ·
//     ungli upar / neeche = KUCH NAHI (category sirf chips / naqshe se; PC ka wheel aur keyboard wahi).
//   Malik: "ek item aage, peeche 10 items — ungli se aage peeche · 3D mein peeche wali bhi nazar aayein · har category mein" +
//          "item bara · category mein jitne items · category ke naam ke saath Urdu · kaun se barcode dikhane hain (check box) — 0.5 = Aadha kg,
//           0.250 = Pao, 0.125 = Aadha pao item ke upar, customer wahin tadad chune · right se left" (preview dekh kar OK).
//   Category = app ke Online Dukan racks (S.racks, tarteeb wahi) · Urdu = racks.ur (malik) warna roman2ur (andaza) · item = webDukan/cat (rate POS se),
//   Urdu naam row[6] (PC) · tasveer = wahi ph_ (na ho = bani hui shakal) · tadad = dukan.js optsOf (POS packet + malik ke ☑ racks.pk).
//   Tokri / counter / WhatsApp order = dukan.js ka PURANA raasta (addToCrate + keyOf) — naya raasta nahi.
//   Raftaar: sirf qareeb ke ~12 items DOM mein (hazar items par bhi halka) · sirf transform / opacity · kamzor phone (LITE) par kam items peeche. AI NAHI.
import { qLab } from './khula.js?v=2.559.0';
import { roman2ur } from './urdu.js?v=2.559.0';

const BOT = /(oil|sharbat|shampoo|syrup|vinegar|sirka|sauce|ketchup|ltr|litre|liter|\d\s?ml\b|bottle|squash|lotion|bleach|phenyl|cleaner|juice|drink|water|honey|shehad|cola|pepsi|sprite|7up)/i;
const TIN = /(ghee|banaspati|\btin\b|dabba)/i;
const JAR = /(masala|mirch|haldi|dhania|zeera|jeera|coffee|\bjam\b|pickle|achar|cream|vaseline|ajwain|elaichi|saunf|kalonji)/i;
const BAG = /(nimko|chips|biscuit|slanty|daal|\bdal\b|rice|chawal|sugar|cheeni|pouch|surf|powder|namak|salt|atta|maida|besan|sooji|suji|chana|moong|masoor|mash|lobia|rajma|matar)/i;
const kindOf = n => TIN.test(n) ? 'tin' : BOT.test(n) ? 'bottle' : JAR.test(n) ? 'jar' : BAG.test(n) ? 'bag' : 'box';
const fq = q => String(+Number(q).toFixed(3));

export function makeQatar(api) {
  const { S, esc, rs, num } = api;
  const $ = id => document.getElementById(id);
  const root = $('qt'), wrap = $('qtWrap'), scene = $('qtScene'), chipsEl = $('qtChips');
  const BEHIND = api.LITE ? 5 : 8, SEL = new Map(), EL = new Map();
  let C = [], ci = 0, pos = 0, tgt = 0, raf = 0, W = 220, H = 310, QTY = 1, infoH = 0, on = false, win = '', P = null, wl = 0, lastV = 0, hintT = 0;
  const ss = { get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const cat = () => C[ci] || { items: [] };
  const N = () => cat().items.length;
  const cur = () => Math.max(0, Math.min(N() - 1, Math.round(tgt)));
  const itAt = i => cat().items[i];
  const urOf = it => String(it.ur || '').trim() || roman2ur(it.n);

  // ---------- 🧴 bina tasveer: bani hui shakal (asal cheez nahi — sirf rang + naam) ----------
  const lab = n => { const w = String(n).split(/\s+/).filter(x => /[a-z]/i.test(x)).reduce((a, b) => (b.length > a.length ? b : a), ''); return (w || String(n)).slice(0, 9); };
  function art(it) {
    const h = api.hueOf(it), c = `hsl(${h} 62% 50%)`, t = esc(lab(it.n)), k = kindOf(it.n);
    const L = y => `<rect x="22" y="${y}" width="76" height="28" rx="6" fill="#fff" opacity=".94"/><text x="60" y="${y + 19}" text-anchor="middle" font-family="Manrope,sans-serif" font-size="12.5" font-weight="800" fill="#1b1f2a">${t}</text>`;
    let g;
    if (k === 'jar') g = `<rect x="30" y="20" width="60" height="20" rx="5" fill="#2b2f3a"/><rect x="24" y="38" width="72" height="108" rx="16" fill="${c}"/><rect x="30" y="44" width="10" height="94" rx="5" fill="#fff" opacity=".22"/>${L(78)}`;
    else if (k === 'bottle') g = `<rect x="49" y="8" width="22" height="14" rx="3" fill="hsl(${h} 50% 32%)"/><path d="M50 22h20v14q22 12 22 34v66q0 12-12 12H40q-12 0-12-12V70q0-22 22-34z" fill="${c}"/><path d="M38 64q0-14 14-22v92H44q-6 0-6-6z" fill="#fff" opacity=".22"/>${L(84)}`;
    else if (k === 'tin') g = `<rect x="20" y="28" width="80" height="116" rx="8" fill="${c}"/><ellipse cx="60" cy="30" rx="40" ry="9" fill="#cfd8dc"/><ellipse cx="60" cy="30" rx="30" ry="5" fill="#90a4ae"/><rect x="20" y="52" width="80" height="6" fill="#000" opacity=".12"/><rect x="20" y="120" width="80" height="6" fill="#000" opacity=".12"/>${L(76)}`;
    else if (k === 'bag') g = `<path d="M24 26h72l6 108q0 10-10 12q-32 6-64 0q-10-2-10-12z" fill="${c}"/><rect x="22" y="14" width="76" height="16" rx="3" fill="hsl(${h} 55% 40%)"/><path d="M32 36q-4 40 0 100" stroke="#fff" stroke-opacity=".25" stroke-width="7" fill="none" stroke-linecap="round"/>${L(70)}<rect x="36" y="106" width="48" height="26" rx="12" fill="#fff" opacity=".3"/>`;
    else g = `<path d="M26 30l14-12h58l-14 12z" fill="hsl(${h} 62% 62%)"/><path d="M84 30l14-12v118l-14 12z" fill="hsl(${h} 55% 38%)"/><rect x="26" y="30" width="58" height="118" fill="${c}"/>${L(80)}`;
    return `<svg viewBox="0 0 120 160" aria-hidden="true">${g}</svg>`;
  }

  // ---------- 📦 tadad (packet / wazan) ----------
  const optsAll = it => api.optsOf(it);
  function optOf(it) {
    const O = optsAll(it); if (!O.length) return null;
    const s = SEL.get(it.id), hit = O.find(x => x.q === s);
    return hit || O.find(x => x.q === 1) || O[0];
  }
  const priceOf = (it, o) => (o ? o.p : it.r);
  const pillsHTML = it => {
    const O = optsAll(it); if (O.length < 2) return '';
    const o = optOf(it);
    return `<div class="qt-pills">${O.map(x => `<button type="button" class="qt-pill${o && x.q === o.q ? ' is-in' : ''}" data-qt-sz="${x.q}"><b>${esc(qLab(x.q, it.u))}</b><small>${rs(x.p)}</small></button>`).join('')}</div>`;
  };
  function cardHTML(it) {
    const o = optOf(it), pic = api.phUrl(it.id), q = api.cnt(it.id), ur = urOf(it);
    return `<div class="qt-card"><span class="qt-tag">${rs(priceOf(it, o))}</span>${q ? `<em class="qt-in">🧺 ${num(q)}</em>` : ''}<div class="qt-art">${pic ? `<img src="${pic}" alt="" draggable="false">` : art(it)}</div><div class="qt-nm"><b>${esc(it.n)}</b>${ur ? `<span class="qt-u" lang="ur" dir="rtl">${esc(ur)}</span>` : ''}</div>${pillsHTML(it)}</div>`;
  }

  // ---------- 🗂 category chips (Roman + Urdu) ----------
  function chips() {
    chipsEl.innerHTML = C.map((c, i) => `<button type="button" class="qt-chip${i === ci ? ' is-in' : ''}" data-qt-c="${i}">${esc(c.name)}${c.ur ? ` <span lang="ur" dir="rtl">${esc(c.ur)}</span>` : ''}<i>${c.items.length}</i></button>`).join('');
    const a = chipsEl.querySelector('.is-in'); if (a) { try { a.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch {} }
  }
  const where = () => { const c = cat(); api.where(C.length ? `<i class="wk">🛒 ${ci + 1}<em>/${C.length}</em></i><span class="wn">${esc(c.name || '')}</span>` : 'Noor Traders'); };

  // ---------- 📐 naap: item screen ki lambai ke hisaab se (patti / neeche ka dabba kabhi nahi chhupe) ----------
  function fit() {
    if (!on) return;
    const R = root.getBoundingClientRect(); if (!R.height) return;
    const top = chipsEl.getBoundingClientRect().bottom - R.top + 4, it = $('qtInfo').getBoundingClientRect().top - R.top, nav = 46, bot = it - nav - 2, av = Math.max(220, bot - top);
    H = Math.min(av * 0.96, 560); W = Math.min(H * 0.78, R.width * 0.75, 380); if (W < H * 0.62) H = W / 0.62;   // v2.538.0: tasveer bari · v2.540.0 (malik: 'picture bari'): neeche ka dabba chhota + card chaura
    const st = root.style;
    st.setProperty('--cw', W.toFixed(0) + 'px'); st.setProperty('--ch', H.toFixed(0) + 'px');
    st.setProperty('--cy', (bot - H / 2).toFixed(0) + 'px'); st.setProperty('--cx', Math.max(W / 2 + 8, R.width * 0.5 - W * 0.45).toFixed(0) + 'px');
    st.setProperty('--nb', (R.height - it + 4).toFixed(0) + 'px');
    place();
  }
  // peeche wali items upar daayein ki taraf chadhti qatar (dukan ki gali jaisi) — pehli kaafi khuli, baqi ek doosre ke peeche jhaankti hui
  function slot(d) {
    const X1 = W * 0.5, XS = W * 0.17, Y1 = -H * 0.12, YS = -H * 0.065, Z1 = -W * 0.45, ZS = -W * 0.3;
    if (d <= 1) return [d * X1, d * Y1, d * Z1, -d * 26];
    return [X1 + (d - 1) * XS, Y1 + (d - 1) * YS, Z1 + (d - 1) * ZS, -26];
  }
  function ensure() {
    const n = N(), lo = Math.max(0, Math.floor(pos) - 2), hi = Math.min(n - 1, Math.floor(pos) + BEHIND + 1);
    for (const [i, el] of EL) if (i < lo || i > hi) { el.remove(); EL.delete(i); }
    for (let i = lo; i <= hi; i++) if (!EL.has(i)) {
      const it = itAt(i); if (!it) continue;
      const el = document.createElement('div'); el.className = 'qt-it'; el.dataset.qi = String(i); el.dataset.id = it.id; el.innerHTML = cardHTML(it);
      wrap.appendChild(el); EL.set(i, el);
    }
    const sig = ci + ':' + lo + ':' + hi;
    if (sig !== win) { win = sig; const ids = []; for (let i = lo; i <= hi; i++) { const it = itAt(i); if (it && !api.phUrl(it.id)) ids.push(it.id); } if (ids.length) api.phWant(ids); }
  }
  function place() {
    if (!on) return;
    ensure();
    for (const [i, e] of EL) {
      const d = i - pos;
      if (d < -1.3 || d > BEHIND + 0.2) { e.style.visibility = 'hidden'; continue; }
      e.style.visibility = 'visible';
      let tr, op;
      if (d >= 0) { const [x, y, z, r] = slot(d); tr = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${r.toFixed(1)}deg)`; op = d > BEHIND - 1 ? Math.max(0, BEHIND + 0.2 - d) : 1; e.style.setProperty('--dk', Math.min(0.45, d * 0.09).toFixed(3)); }
      else { const a = -d; tr = `translate(-50%,-50%) translate3d(${(-a * 115).toFixed(1)}%,${(a * 30).toFixed(1)}px,${(a * 160).toFixed(1)}px) rotateY(${(a * 32).toFixed(1)}deg)`; op = Math.max(0, 1 - a * 1.2); e.style.setProperty('--dk', '0'); }
      e.style.transform = tr; e.style.opacity = String(op); e.style.zIndex = String(500 - Math.round(d * 10));
      e.classList.toggle('fr', Math.abs(d) < 0.5);
    }
    $('qtPos').textContent = N() ? `${cur() + 1} / ${N()}` : '0';
  }
  function loop() { pos += (tgt - pos) * 0.2; if (api.RM || Math.abs(tgt - pos) < 0.002) { pos = tgt; raf = 0; place(); return; } place(); raf = requestAnimationFrame(loop); }
  function go(t) { if (!N()) return; tgt = Math.max(0, Math.min(N() - 1, t)); QTY = 1; info(); save(); if (!raf) raf = requestAnimationFrame(loop); }
  function clearEl() { for (const el of EL.values()) el.remove(); EL.clear(); win = ''; }
  function setCat(i, dir, at) {
    if (i < 0 || i >= C.length) { bump(dir); return; }
    const done = () => { ci = i; pos = tgt = Math.max(0, Math.min(N() - 1, at || 0)); QTY = 1; clearEl(); chips(); where(); place(); info(); save(); };
    if (api.RM || !dir) { done(); return; }
    wrap.style.opacity = '0';   // v2.538.0: category badle to tasveer upar / neeche nahi hilti — sirf halki fade
    setTimeout(() => { done(); wrap.style.opacity = '1'; }, 180);
    api.buzz(8);
  }
  function bump() {}   // v2.538.0: aakhri category par bhi tasveer nahi hilti
  const save = () => { const it = itAt(cur()); ss.set('nt-dk-qt', { k: cat().key, id: it ? it.id : '' }); };

  // ---------- 🧾 neeche ka dabba: rate · tadad · counter par rakho (v2.540.0: naam / Urdu CSS se chhupe — card par likha hai) ----------
  function info() {
    const it = itAt(cur()), box = $('qtInfo');
    if (!it) { box.hidden = true; return; } box.hidden = false;
    const o = optOf(it), k = api.keyOf(it, o ? o.q : 0), have = Number(S.crate[k]) || 0;
    $('qtN').textContent = it.n; $('qtU').textContent = urOf(it);
    $('qtP').textContent = rs(priceOf(it, o));
    $('qtS').textContent = o ? `${qLab(o.q, it.u)}${o.q < 1 ? ` (${fq(o.q)})` : ''}${o.pk ? ' · packet' : ''}${o.q !== 1 ? ` · ${rs(it.r)}/${it.u || 'kg'}` : ''}` : (it.u && /[a-z]/i.test(it.u) ? 'fi ' + it.u : '');   // v2.538.0: '168' jaisa hindsa unit nahi
    $('qtQ').textContent = String(QTY);
    const dEl = $('qtD'); if (dEl) { const t = String((S.ds || {})[it.id] || '').replace(/\s+/g, ' ').trim().slice(0, 140); dEl.textContent = t; dEl.hidden = !t; const hh = box.offsetHeight; if (hh !== infoH) { infoH = hh; fit(); } }   // v2.528.0: malik ki likhi tafseel (dabba bara / chhota hua to qatar dobara naapo)
    const a = $('qtAdd'); a.classList.toggle('ok', have > 0); a.textContent = have ? `🧺 Aur rakho (${num(have)})` : '🧺 Counter par rakho';
  }
  function repaint(id) { for (const el of EL.values()) if (el.dataset.id === id) { const it = S.items.get(id); if (it) el.innerHTML = cardHTML(it); } }

  // ---------- 👆 ungli: daayein / baayein = item · upar / neeche = category ----------
  scene.addEventListener('pointerdown', e => { if (e.button) return; P = { x: e.clientX, y: e.clientY, p: pos, ax: 0, lx: e.clientX, lt: performance.now(), v: 0, el: e.target }; try { scene.setPointerCapture(e.pointerId); } catch {} cancelAnimationFrame(raf); raf = 0; hideHint(); });
  scene.addEventListener('pointermove', e => {
    if (!P) return; const dx = e.clientX - P.x, dy = e.clientY - P.y;
    if (!P.ax && Math.hypot(dx, dy) > 8) P.ax = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    if (P.ax === 'x') {
      const now = performance.now(), dt = Math.max(1, now - P.lt); P.v = 0.8 * P.v + 0.2 * ((P.lx - e.clientX) / dt); P.lx = e.clientX; P.lt = now;
      let p = P.p + (P.x - e.clientX) / 200; const n = N() - 1; if (p < 0) p *= 0.35; if (p > n) p = n + (p - n) * 0.35; pos = p; place();
    }
  });
  function up(e) {
    if (!P) return; const dy = e.clientY - P.y, ax = P.ax, el = P.el; P = null;
    if (ax === 'x') { tgt = pos; go(Math.round(pos + lastV * 1000 / 200 * 0.22)); api.buzz(6); return; }
    if (ax === 'y') return;   // v2.526.0: ungli upar / neeche = kuch nahi (malik: band)
    const card = el && el.closest && el.closest('.qt-it'); if (!card) return;
    const i = Number(card.dataset.qi), it = itAt(i); if (!it) return;
    if (i !== cur()) { go(i); api.sfx('pick'); return; }
    const pb = el.closest('[data-qt-sz]');
    if (pb) { SEL.set(it.id, Number(pb.dataset.qtSz)); repaint(it.id); }
    const o = optOf(it);
    api.addToCrate(api.keyOf(it, o ? o.q : 0), 1, card); QTY = 1; info();   // v2.526.0: tap = 1 adad counter par (chip par tap = wohi tadad)
  }
  scene.addEventListener('pointerup', e => { lastV = P ? P.v : 0; up(e); });
  scene.addEventListener('pointercancel', e => { lastV = 0; if (P) { P.ax = P.ax === 'y' ? 'y' : 0; P.el = null; } up(e); });
  scene.addEventListener('wheel', e => { e.preventDefault(); const now = Date.now(); if (now - wl < 140) return; wl = now; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) go(cur() + (e.deltaX > 0 ? 1 : -1)); else setCat(ci + (e.deltaY > 0 ? 1 : -1), e.deltaY > 0 ? 1 : -1); }, { passive: false });
  root.addEventListener('click', e => {
    const t = e.target;
    const c = t.closest('[data-qt-c]'); if (c) { const i = Number(c.dataset.qtC); if (i !== ci) setCat(i, i > ci ? 1 : -1); return; }
    if (t.closest('#qtNx')) { go(cur() + 1); return; }
    if (t.closest('#qtPv')) { go(cur() - 1); return; }
    if (t.closest('#qtM')) { QTY = Math.max(1, QTY - 1); $('qtQ').textContent = String(QTY); return; }
    if (t.closest('#qtPl')) { QTY = Math.min(999, QTY + 1); $('qtQ').textContent = String(QTY); return; }
    if (t.closest('#qtAdd')) {
      const it = itAt(cur()); if (!it) return; const o = optOf(it);
      const fr = [...EL.values()].find(x => x.classList.contains('fr')), img = fr && fr.querySelector('.qt-art img, .qt-art svg');
      api.addToCrate(api.keyOf(it, o ? o.q : 0), QTY, img || null); QTY = 1; info();
    }
  });
  function hideHint() { clearTimeout(hintT); const h = $('qtHint'); if (h) h.hidden = true; }

  return {
    build(keepId) {
      const ph = id => !!api.phUrl(id) || api.phHas(id);
      const old = keepId || (itAt(cur()) || {}).id, oldK = cat().key;
      C = S.racks.filter(rk => rk.items && rk.items.length).map(rk => ({ key: rk.key, name: rk.name, ur: String((S.urk || {})[rk.key] || '').trim() || roman2ur(rk.name), items: rk.items.slice().sort((a, b) => (ph(b.id) - ph(a.id)) || a.n.localeCompare(b.n)) }));
      const st = ss.get('nt-dk-qt') || {}, want = old || st.id, wk = oldK || st.k;
      let c = C.findIndex(x => x.key === wk); if (c < 0) c = 0;
      ci = c; const i = want ? cat().items.findIndex(x => x.id === want) : -1;
      pos = tgt = i >= 0 ? i : 0;
      clearEl(); chips(); if (on) { where(); fit(); } info();
      if (!C.length) wrap.innerHTML = '<p class="qt-empty">Abhi dukan par maal nahi saja — thori der baad dobara dekhein.</p>';
    },
    show() { if (on) return; on = true; root.hidden = false; requestAnimationFrame(() => { fit(); where(); }); },
    hint() { if (ss.get('nt-dk-qh') || !N()) return; ss.set('nt-dk-qh', 1); const h = $('qtHint'); if (!h) return; h.hidden = false; hintT = setTimeout(hideHint, 5200); },
    on: () => on,
    fit,
    info: () => { if (on) info(); },
    mark(id) { if (on) repaint(id); },
    photo(id, url) { for (const el of EL.values()) if (el.dataset.id === id) { const a = el.querySelector('.qt-art'); if (a && url) a.innerHTML = `<img src="${url}" alt="" draggable="false">`; } },
    cats: () => C.map((c, i) => ({ i, name: c.name, ur: c.ur, n: c.items.length, cur: i === ci })),
    goCat(i) { if (i !== ci) setCat(i, i > ci ? 1 : -1); },
    showItem(id) {
      const it = S.items.get(id); if (!it) return false;
      const c = C.findIndex(x => x.items.some(y => y.id === id)); if (c < 0) return false;
      const i = C[c].items.findIndex(y => y.id === id);
      if (c !== ci) setCat(c, 0, i); else go(i);
      setTimeout(() => { for (const el of EL.values()) if (el.dataset.id === id) { el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 2600); } }, 420);
      return true;
    },
    key(k) { if (k === 'ArrowRight') go(cur() + 1); else if (k === 'ArrowLeft') go(cur() - 1); else if (k === 'ArrowDown') setCat(ci + 1, 1); else if (k === 'ArrowUp') setCat(ci - 1, -1); else return false; return true; }
  };
}
