// web-malik.js — v2.528.0 (17 Dec 2026): 🧑‍💼 MALIK KI ITEM SCREEN — Online Dukan ka naya ghar (web-dukan.js ka view 'mk')
//   Malik: "Malik ki bhi aisi screen banao, same, yahan par hi hum sara kaam kar sakein · har item ke upar tasveer ka option aur description agar likhni ho ·
//           yahan par hi nayi category plus · yahan se hi item ke upar category chunne ka option — item par chip dabaya to wo us category mein chali jaye ·
//           pehle wali setting nahi samajh aati, us ki ab zaroorat bhi nahi" + "same website jaise · wahan par chips honge kaam karne wale aur website par wo nahi honge"
//           (preview dekh kar: "Bana do").
//   Nazara = website ki qatar (dukan/qatar.js) jaisa: upar category chips · ek item saamne, baqi peeche · neeche ka dabba.
//   Farq: neeche ke dabbe mein MALIK ke kaam ke chips (gahak ki website par ye NAHI hote — website ka code alag file hai):
//     📷 Tasveer (saamne wale item par tap) · ✏️ Tafseel (racks.ds[id], ≤140 harf — website par item ke neeche) · 🙈 Chhupao (racks.hide) ·
//     📦 Tadad (racks.pk — sirf malik) · 🗂 category chips: chip dabaya = item us category mein (racks.ic) + ↩ Wapas · ＋ Nayi category.
//   Upar category chip: tap = wo category · chuni hui par dobara tap = naam / Urdu naam / tarteeb ⬅ ➡ / website se chhupao.
//   Data wahi purana (webDukan/racks — saveWebRacks, ek save) · sirf naya khana racks.ds. POS / stock / rate par KOI asar nahi. AI NAHI.
//   Raftaar: sirf qareeb ke ~12 items DOM mein · paint() bar bar aata hai (Firestore / save) — screen dobara nahi banti, sirf badli cheez.
//   data-* ke naam: sirf data-mk (web-dukan.js ke purane data-* se takrao nahi).
import { roman2ur } from './dukan/urdu.js?v=2.547.0';

const DS_MAX = 140;
const BEHIND = 7;
const hue = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };
const lab = n => { const w = String(n).split(/\s+/).filter(x => /[a-z]/i.test(x)).reduce((a, b) => (b.length > a.length ? b : a), ''); return (w || String(n)).slice(0, 9); };
export const dsClean = v => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, DS_MAX);

export function makeMalik(api) {
  const { $, esc, num } = api;
  const EL = new Map(), asked = new Map();
  let root = null, ck = '', curId = '', C = [], L = [], all = [], pos = 0, tgt = 0, raf = 0, CW = 220, CH = 310, P = null, lastV = 0, dirty = false, lsig = '',
    undo = null, toastT = 0, going = false, sq = '', tap = 0;
  const W = () => api.W();
  const N = () => L.length;
  const cur = () => Math.max(0, Math.min(N() - 1, Math.round(tgt)));
  const front = () => L[cur()] || null;
  const byId = id => all.find(x => x.id === id) || null;
  const dsOf = id => dsClean((W().racks.ds || {})[id]);
  const urOf = c => String((W().racks.ur || {})[c.k] || '').trim() || roman2ur(c.name);
  // v2.543.0: 📦 phone ki copy dikh rahi ho (taza data abhi nahi) = sirf dekhna / aage-peeche — badalna taza data ke baad
  const ED = new Set(['newcat', 'mv', 'pic', 'ds', 'dsdel', 'hide', 'pk', 'pkq', 'catmv', 'cathide']);
  const edOk = () => { if (!api.live || api.live()) return true; toast('⏳ Taza data aa raha hai — chand second baad dobara dabayein'); return false; };

  // ---------- 🧴 bina tasveer: bani hui shakal (website jaisi — asal cheez nahi) ----------
  function art(it) {
    const h = hue(it.n), c = `hsl(${h} 62% 50%)`;
    return `<svg viewBox="0 0 120 160" aria-hidden="true"><path d="M26 30l14-12h58l-14 12z" fill="hsl(${h} 62% 62%)"/><path d="M84 30l14-12v118l-14 12z" fill="hsl(${h} 55% 38%)"/><rect x="26" y="30" width="58" height="118" fill="${c}"/><rect x="22" y="80" width="76" height="28" rx="6" fill="#fff" opacity=".94"/><text x="60" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1b1f2a">${esc(lab(it.n))}</text></svg>`;
  }
  const cardSig = it => [it.id, it.n, it.r, it.u, it.hide ? 1 : 0, it.pic ? 1 : 0, api.phUrl(it.id), W().busy.has(it.id) ? 1 : 0].join('|');
  function cardHTML(it) {
    const pic = it.pic || W().busy.has(it.id) ? api.phUrl(it.id) : '';
    return `<div class="mk-card${it.hide ? ' off' : ''}"><span class="mk-tag">Rs ${num(it.r)}</span>${it.hide ? '<em class="mk-hid">🙈 Chhupi hui</em>' : ''}${W().busy.has(it.id) ? '<em class="mk-busy">⏳</em>' : ''}<div class="mk-art${pic ? '' : ' none'}" data-th="${esc(it.id)}"${pic ? ` style="background-image:url(&quot;${pic}&quot;)"` : ''}>${pic ? '' : art(it)}</div><div class="mk-nm"><b>${esc(it.n)}</b>${it.u ? `<span>fi ${esc(it.u)}</span>` : ''}</div><span class="mk-cam">📷 Tasveer ${it.pic ? 'badlo' : 'lagao'}</span></div>`;
  }

  // ---------- 🧱 dhancha (ek dafa) ----------
  function mount(body) {
    body.innerHTML = `<div class="mk" id="mkRoot"><div class="mk-chips" id="mkChips"></div><div class="mk-scene" id="mkScene"><div class="mk-floor" aria-hidden="true"></div><div class="mk-wrap" id="mkWrap"></div><div class="mk-nav"><button type="button" class="mk-nb" data-mk="prev" aria-label="Pichhla item">‹</button><span id="mkPos">0</span><button type="button" class="mk-nb" data-mk="next" aria-label="Agla item">›</button><button type="button" class="mk-nb mk-find" data-mk="find" aria-label="Item dhoondo">🔍</button></div><div class="mk-toast" id="mkToast" hidden></div></div><div class="mk-info" id="mkInfo"></div></div>`;
    root = $('mkRoot'); EL.clear(); lsig = '';
    const scene = $('mkScene');
    scene.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.mk-nav, .mk-toast')) return; P = { x: e.clientX, y: e.clientY, p: pos, ax: 0, lx: e.clientX, lt: performance.now(), v: 0, el: e.target }; try { scene.setPointerCapture(e.pointerId); } catch {} cancelAnimationFrame(raf); raf = 0; });
    scene.addEventListener('pointermove', e => {
      if (!P) return; const dx = e.clientX - P.x, dy = e.clientY - P.y;
      if (!P.ax && Math.hypot(dx, dy) > 8) P.ax = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (P.ax === 'x') {
        const now = performance.now(), dt = Math.max(1, now - P.lt); P.v = 0.8 * P.v + 0.2 * ((P.lx - e.clientX) / dt); P.lx = e.clientX; P.lt = now;
        let p = P.p + (P.x - e.clientX) / 200; const n = N() - 1; if (p < 0) p *= 0.35; if (p > n) p = n + (p - n) * 0.35; pos = p; place();
      }
    });
    const up = (e, cancel) => {
      if (!P) return; const ax = P.ax, el = P.el; lastV = cancel ? 0 : P.v; P = null;
      if (ax === 'x') { tgt = pos; go(Math.round(pos + lastV * 1000 / 200 * 0.22)); }
      else if (!ax && !cancel) { const card = el && el.closest && el.closest('.mk-it'); if (card) { const i = Number(card.dataset.mi); if (i !== cur()) go(i); else tap = performance.now(); } }   // saamne wale par tap = tasveer (sheet 'click' par khulti hai — pointerup par kholte to wohi tap sheet ke peeche lag kar use band kar deta) · ungli upar / neeche = kuch nahi (website jaisa)
      if (dirty) { dirty = false; paint(); }
    };
    scene.addEventListener('pointerup', e => up(e, false));
    scene.addEventListener('click', e => { const ok = tap && performance.now() - tap < 700; tap = 0; if (ok && !e.target.closest('.mk-nav, .mk-toast') && edOk()) picSheet(); });
    scene.addEventListener('pointercancel', e => up(e, true));
    scene.addEventListener('wheel', e => { e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (d) go(cur() + (d > 0 ? 1 : -1)); }, { passive: false });
  }

  // ---------- 📐 naap + jagah (website qatar wala hisaab) ----------
  function fit() {
    const sc = $('mkScene'); if (!sc || !root) return;
    const w = sc.clientWidth, h = sc.clientHeight; if (!w || !h) return;
    const bot = h - 54, av = Math.max(200, bot - 8);
    CH = Math.min(av * 0.84, 430); CW = Math.min(CH * 0.7, w * 0.6, 300); if (CW < CH * 0.6) CH = CW / 0.6;
    const st = root.style;
    st.setProperty('--cw', CW.toFixed(0) + 'px'); st.setProperty('--ch', CH.toFixed(0) + 'px');
    st.setProperty('--cy', (bot - CH / 2).toFixed(0) + 'px'); st.setProperty('--cx', Math.max(CW / 2 + 8, w * 0.5 - CW * 0.45).toFixed(0) + 'px');
    place();
  }
  function slot(d) {
    const X1 = CW * 0.5, XS = CW * 0.17, Y1 = -CH * 0.12, YS = -CH * 0.065, Z1 = -CW * 0.45, ZS = -CW * 0.3;
    if (d <= 1) return [d * X1, d * Y1, d * Z1, -d * 26];
    return [X1 + (d - 1) * XS, Y1 + (d - 1) * YS, Z1 + (d - 1) * ZS, -26];
  }
  function ensure() {
    const wrap = $('mkWrap'); if (!wrap) return;
    const n = N(), lo = Math.max(0, Math.floor(pos) - 2), hi = Math.min(n - 1, Math.floor(pos) + BEHIND + 1), want = [];
    for (const [i, el] of EL) if (i < lo || i > hi) { el.remove(); EL.delete(i); }
    for (let i = lo; i <= hi; i++) {
      const it = L[i]; if (!it) continue; const sg = cardSig(it); let el = EL.get(i);
      if (!el) { el = document.createElement('div'); el.className = 'mk-it'; el.dataset.mi = String(i); wrap.appendChild(el); EL.set(i, el); }
      if (el._sg !== sg) { el._sg = sg; el.dataset.id = it.id; el.innerHTML = cardHTML(it); }
      if (it.pic && !api.phUrl(it.id) && asked.get(it.id) !== W().ph[it.id]) { asked.set(it.id, W().ph[it.id]); want.push(it.id); }   // ek tasveer ek dafa maango (har frame nahi)
    }
    if (want.length) api.phWant(want);
  }
  function place() {
    if (!root || !root.isConnected) return;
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
    const p = $('mkPos'); if (p) p.textContent = N() ? `${cur() + 1} / ${N()}` : '0';
  }
  function loop() { pos += (tgt - pos) * 0.2; if (Math.abs(tgt - pos) < 0.002) { pos = tgt; raf = 0; place(); return; } place(); raf = requestAnimationFrame(loop); }
  function go(t) { if (!N()) return; tgt = Math.max(0, Math.min(N() - 1, t)); const it = front(); curId = it ? it.id : ''; info(); if (!raf) raf = requestAnimationFrame(loop); }
  function clearEl() { for (const el of EL.values()) el.remove(); EL.clear(); }

  // ---------- 🗂 upar: category chips ----------
  function chips() {
    const el = $('mkChips'); if (!el) return;
    const h = C.map(c => `<button type="button" class="mk-chip${c.k === ck ? ' is-in' : ''}${c.off ? ' off' : ''}" data-mk="cat" data-k="${esc(c.k)}">${c.off ? '🙈 ' : ''}${esc(c.name)} <span lang="ur" dir="rtl">${esc(urOf(c))}</span><i>${num(c.n)}</i>${c.k === ck ? '<u>✏️</u>' : ''}</button>`).join('') + '<button type="button" class="mk-chip mk-new" data-mk="newcat">＋ Nayi category</button>';
    if (el._h === h) return; const first = el._h === undefined || el._ck !== ck; el._h = h; el._ck = ck;
    const x = el.scrollLeft; el.innerHTML = h; el.scrollLeft = x;
    if (first) { const a = el.querySelector('.is-in'); if (a) { try { a.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch {} } }
  }

  // ---------- 🧾 neeche ka dabba: naam · rate · tafseel + MALIK ke kaam ke chips ----------
  function info() {
    const el = $('mkInfo'); if (!el) return;
    const it = front(), w = W(); let h;
    if (!it) { const c = C.find(x => x.k === ck); h = `<p class="mk-none">${C.length ? `"${esc(c ? c.name : '')}" mein abhi koi item nahi. Kisi aur category ki item saamne la kar neeche is naam ka chip dabayein — item yahan aa jayegi.` : 'Abhi koi item nahi (stock aur rate wali items yahan aati hain).'}</p>`; }
    else {
      const ds = dsOf(it.id), st = w.rkIds.has(it.id) || w.rkWait.has(it.id) || w.busy.has(it.id) ? '⏳' : w.err.has(it.id) ? '✕' : w.ok.has(it.id) ? '✅' : '';
      h = `<div class="mk-tt"><b>${esc(it.n)}</b>${st ? `<i class="mk-sv${st === '✕' ? ' bad' : ''}">${st}</i>` : ''}<span class="mk-pr">Rs ${num(it.r)}${it.u ? `<small>/ ${esc(it.u)}</small>` : ''}</span></div>
${ds ? `<button type="button" class="mk-ds" data-mk="ds">${esc(ds)}</button>` : ''}
<div class="mk-tools"><button type="button" class="mk-b" data-mk="pic">📷 Tasveer</button><button type="button" class="mk-b" data-mk="ds">✏️ Tafseel</button><button type="button" class="mk-b${it.hide ? ' on' : ''}" data-mk="hide">${it.hide ? '👁 Dikhao' : '🙈 Chhupao'}</button>${api.own() ? '<button type="button" class="mk-b" data-mk="pk">📦 Tadad</button>' : ''}</div>
<small class="mk-lb">🗂 Category chunein — chip dabate hi item wahan chali jayegi${api.onPh(it.id) ? ' (ye item rack ki photo par lagi hai: website par usi rack mein rahegi)' : ''}</small>
<div class="mk-cats" id="mkCats">${C.map(c => `<button type="button" class="mk-c${c.k === it.c ? ' is-in' : ''}" data-mk="mv" data-k="${esc(c.k)}">${c.k === it.c ? '✓ ' : ''}${esc(c.name)}</button>`).join('')}<button type="button" class="mk-c mk-new" data-mk="newcat" data-for="${esc(it.id)}">＋ Nayi</button></div>`;
    }
    if (el._h === h) return; const sameIt = el._id === (it ? it.id : ''), cats = $('mkCats'), x = cats ? cats.scrollLeft : 0;
    el._h = h; el._id = it ? it.id : ''; el.innerHTML = h;
    const c2 = $('mkCats'); if (c2) { if (sameIt) c2.scrollLeft = x; else { const a = c2.querySelector('.is-in'); if (a) c2.scrollLeft = Math.max(0, a.offsetLeft - 12); } }
  }

  // ---------- 🖌 paint (web-dukan.js ka paint() yahan bhejta hai — bar bar) ----------
  function paint() {
    const body = $('wdBody'); if (!body) return;
    $('wdStrip').innerHTML = ''; $('wdFoot').innerHTML = '';
    const L0 = api.items();
    if (!L0) { root = null; body.innerHTML = '<div class="mk"><div class="mk-scene"><p class="mk-empty">⏳ Items load ho rahe hain…</p></div></div>'; return; }
    if (P) { dirty = true; return; }   // ungli screen par = baad mein (kaam na toote)
    const fresh = !root || !root.isConnected;
    if (fresh) mount(body);
    all = L0; C = api.racksOf(L0);
    if (!C.some(c => c.k === ck)) { const hit = curId && byId(curId); ck = hit ? hit.c : (C.find(c => !c.off && c.n) || C[0] || { k: '' }).k; }
    L = L0.filter(it => it.c === ck).sort((a, b) => a.n.localeCompare(b.n) || String(a.id).localeCompare(String(b.id)));
    const sg = ck + '\n' + L.map(x => x.id).join(',');
    if (sg !== lsig) {
      lsig = sg; clearEl();
      let i = curId ? L.findIndex(x => x.id === curId) : -1; if (i < 0) i = Math.max(0, Math.min(N() - 1, Math.round(tgt)));
      cancelAnimationFrame(raf); raf = 0; pos = tgt = N() ? i : 0; const it = front(); curId = it ? it.id : '';
      const wrap = $('mkWrap'); const old = wrap.querySelector('.mk-empty'); if (old) old.remove();
      if (!N()) wrap.insertAdjacentHTML('beforeend', `<p class="mk-empty">${C.length ? 'Is category mein abhi koi item nahi.' : 'Abhi dukan par maal nahi.'}</p>`);
    }
    chips(); info();
    if (fresh) { fit(); requestAnimationFrame(fit); } else place();
  }

  // ---------- 🍞 chhota paigham (+ ↩ Wapas) ----------
  function toast(msg, un) {
    const t = $('mkToast'); if (!t) return; undo = un || null;
    t.innerHTML = `<span>${esc(msg)}</span>${un ? '<button type="button" data-mk="undo">↩ Wapas</button>' : ''}`; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { const x = $('mkToast'); if (x) x.hidden = true; undo = null; }, un ? 7000 : 2600);
  }

  // ---------- 🗂 item -> category ----------
  function setCatOf(id, k) {
    const w = W(), it = byId(id); if (!it) return false;
    if (k === it.pc) delete w.racks.ic[id]; else w.racks.ic[id] = k;
    if (!C.some(c => c.k === k) && !w.racks.order.includes(k)) w.racks.order = [...C.map(c => c.k), k];
    w.rkIds.add(id); w.ok.delete(id); w.err.delete(id);
    return true;
  }
  function move(id, k) {
    const it = byId(id); if (!it || going) return;
    if (it.c === k) { toast(`"${it.n}" pehle se ${api.rackName(k)} mein hai`); return; }
    if (it.k && it.k !== 'n') { toast('Ye khula maal hai — is ki jagah alag section hai'); return; }
    const w = W(), had = Object.prototype.hasOwnProperty.call(w.racks.ic, id), prev = w.racks.ic[id], order = w.racks.order.slice(), nm = it.n;
    const fin = () => { going = false; if (!api.W() || !setCatOf(id, k)) return; api.sheetClose();
      toast(`🗂 "${nm}" → ${api.rackName(k)}`, () => { const x = api.W(); if (had) x.racks.ic[id] = prev; else delete x.racks.ic[id]; x.racks.order = order; x.rkIds.add(id); curId = id; ck = it.c; api.save(); });
      api.save(); };
    const el = [...EL.values()].find(x => x.dataset.id === id && x.classList.contains('fr'));
    if (el) { going = true; el.classList.add('go'); setTimeout(fin, 190); } else fin();
  }
  function newCat(name, forId) {
    name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!name) return;
    const w = W(), low = name.toLowerCase(), old = C.find(c => c.k.toLowerCase() === low || c.name.toLowerCase() === low), k = old ? old.k : name;
    api.sheetClose();
    if (forId) { if (!old && !w.racks.order.includes(k)) w.racks.order = [...C.map(c => c.k), k]; move(forId, k); return; }
    if (old) { ck = k; curId = ''; tgt = 0; toast(`"${old.name}" pehle se hai — wohi khol di`); paint(); return; }
    if (!w.racks.order.includes(k)) w.racks.order = [...C.map(c => c.k), k];
    ck = k; curId = ''; tgt = 0; toast(`➕ Nayi category "${name}" ban gayi — ab items par is ka chip dabayein`); api.save();
  }

  // ---------- 📄 sheets ----------
  function picSheet() {
    const it = front(); if (!it) return; W().act = it.id;
    api.sheet(`<h3 class="wd-st">📷 ${esc(it.n)}</h3><div class="wd-chips"><button type="button" class="wd-chip" data-shot="cam">📸 Camera</button><button type="button" class="wd-chip" data-shot="gal">🖼 Gallery</button>${it.pic ? '<button type="button" class="wd-chip bad" data-wd="delph">🗑 Tasveer hatao</button>' : ''}</div><p class="wd-note">${it.pic ? '✅ Tasveer lagi hai — nayi lein to purani ki jagah lag jayegi.' : 'Tasveer lein, kaat kar Save karein — website par isi item par lag jayegi.'}</p>`);
  }
  function dsSheet() {
    const it = front(); if (!it) return; const ds = dsOf(it.id);
    api.sheet(`<h3 class="wd-st">✏️ ${esc(it.n)} — tafseel</h3><form class="mk-form" data-form="mkds" data-id="${esc(it.id)}"><textarea name="d" id="mkDs" rows="3" maxlength="${DS_MAX}" placeholder="Maslan: Taza maal · 1 kg ka packet · ghar ke liye behtareen">${esc(ds)}</textarea><div class="wd-chips"><button type="submit" class="wd-main">💾 Save</button>${ds ? '<button type="button" class="wd-chip bad" data-mk="dsdel">🗑 Tafseel hatao</button>' : ''}</div></form><p class="wd-note">Gahak ko website par item ke neeche nazar aayegi (${DS_MAX} harf tak). Khali chhor kar Save = tafseel nahi.</p>`);
    setTimeout(() => { const t = $('mkDs'); if (t) { try { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } catch {} } }, 60);
  }
  function setDs(id, v) {
    const w = W(), it = byId(id); if (!it) return; v = dsClean(v); w.racks.ds = w.racks.ds || {};
    if (v) w.racks.ds[id] = v; else delete w.racks.ds[id];
    w.rkIds.add(id); w.ok.delete(id); w.err.delete(id);
    api.sheetClose(); toast(v ? '✏️ Tafseel website par ja rahi hai' : '🗑 Tafseel hata di'); api.save();
  }
  function catSheet(k) {
    const c = C.find(x => x.k === k); if (!c) return; const i = C.indexOf(c), w = W();
    api.sheet(`<h3 class="wd-st">🗂 ${esc(c.name)}</h3><form class="mk-form" data-form="mkren" data-k="${esc(k)}"><label>Naam<input name="n" value="${esc(c.name)}" placeholder="${esc(api.title(k))}" maxlength="40" autocomplete="off"></label><label>Urdu naam (khali = khud ban jata hai)<input name="u" value="${esc(w.racks.ur[k] || '')}" placeholder="${esc(roman2ur(c.name))}" maxlength="40" lang="ur" dir="rtl" autocomplete="off"></label><button type="submit" class="wd-chip">💾 Naam save</button></form>
<h3>↔ Tarteeb (website par bhi yehi) — ${i + 1} / ${C.length}</h3><div class="wd-chips"><button type="button" class="wd-chip" data-mk="catmv" data-d="-1" data-k="${esc(k)}"${i ? '' : ' disabled'}>⬅ Pehle</button><button type="button" class="wd-chip" data-mk="catmv" data-d="1" data-k="${esc(k)}"${i < C.length - 1 ? '' : ' disabled'}>Baad mein ➡</button></div>
<h3>👁 Website</h3><div class="wd-chips"><button type="button" class="wd-chip${c.off ? ' is-in' : ''}" data-mk="cathide" data-k="${esc(k)}">${c.off ? '👁 Website par dikhao' : '🙈 Website se chhupao'}</button></div>
<p class="wd-note">${num(c.n)} items${c.off ? ' · abhi gahak ko ye category nazar nahi aati' : ''}. POS mein kuch nahi badalta.</p>`);
  }
  function pkSheet() {
    const it = front(); if (!it || !api.own()) return; const { qs, pm } = api.pkQs(it);
    if (qs.length < 2) { api.sheet(`<h3 class="wd-st">📦 ${esc(it.n)}</h3><p class="wd-note">Is item ki ek hi tadad hai — chunne ko kuch nahi.</p>`); return; }
    const on = api.pkPick(qs, W().racks.pk[it.id]);
    api.sheet(`<h3 class="wd-st">📦 ${esc(it.n)} — website par kaun si tadad?</h3><div class="wd-chips">${qs.map(q => `<button type="button" class="wd-chip${on.includes(q) ? ' is-in' : ''}" data-mk="pkq" data-q="${q}" aria-pressed="${on.includes(q)}">${on.includes(q) ? '☑' : '☐'} ${esc(api.qLab(q, it.u))} <small>Rs ${num(pm.has(q) ? pm.get(q) : q === 1 ? it.r : it.r * q)}${pm.has(q) ? ' 📦' : ''}</small></button>`).join('')}</div><p class="wd-note">☑ wali tadad gahak ko item par nazar aayegi (📦 = POS ka barcode). Kam az kam ek zaroor — sab hatao to sab dikhengi.</p>`);
  }
  function pkTick(q) {
    const it = front(); if (!it || !api.own()) return; const w = W(), { qs } = api.pkQs(it), on = new Set(api.pkPick(qs, w.racks.pk[it.id]));
    if (on.has(q)) on.delete(q); else on.add(q);
    const keep = qs.filter(x => on.has(x));
    if (!keep.length || keep.length === qs.length) delete w.racks.pk[it.id]; else w.racks.pk[it.id] = keep;
    pkSheet(); api.save();
  }
  const findList = () => { const q = sq.trim(); if (!q) return '<p class="wd-note">Naam likhein — item jis category mein bhi ho, saamne aa jayegi.</p>';
    const r = api.find(all, q), hits = [...r.hits, ...r.near].slice(0, 40);
    return hits.length ? hits.map(it => `<button type="button" class="mk-row" data-mk="jump" data-id="${esc(it.id)}"><b>${esc(it.n)}</b><small>Rs ${num(it.r)} · ${esc(api.rackName(it.c))}${it.hide ? ' · 🙈' : ''}${it.pic ? '' : ' · 📷 nahi'}</small></button>`).join('') : '<p class="wd-note">Is naam ki item nahi mili.</p>'; };
  function findSheet() {
    api.sheet(`<h3 class="wd-st">🔍 Item dhoondo</h3><label class="mk-q"><input id="mkQ" type="search" placeholder="Item ka naam…" value="${esc(sq)}" autocomplete="off"></label><div class="mk-ql" id="mkQL">${findList()}</div>`);
    setTimeout(() => { const t = $('mkQ'); if (t) { try { t.focus(); } catch {} } }, 60);
  }
  function menu() {
    const own = api.own(), ch = (attr, t) => `<button type="button" class="wd-chip" ${attr}>${t}</button>`;
    return `<h3>🌐 Website</h3><div class="wd-chips">${ch('data-wd="site"', '🌐 Website kholo')}${ch('data-wd="share"', '🔗 Link bhejo')}${ch('data-wd="copy"', '📋 Link copy')}</div>
${own ? `<h3>🏪 Dukan</h3><div class="wd-chips">${ch('data-wd="info"', '🏪 Dukan ki maloomat')}${ch('data-wd="pub"', '🔄 Rates abhi website par bhejo')}</div>` : ''}
<p class="wd-note">Website par sirf naam, retail rate, tasveer aur tafseel jati hai — khareed / nafa kabhi nahi. Rates PC khud bhejta hai.</p>
${api.oldOn() ? '<button type="button" class="mk-old" data-wd="oldlist">🗒 Purani list wali screen kholo</button>' : ''}`;
  }

  // ---------- 👆 click / form / likhna (web-dukan.js se) ----------
  function click(e) {
    const a = e.target.closest('[data-mk]'); if (!a) return false;
    const m = a.dataset.mk, it = front(), w = W();
    if ((ED.has(m) || (m === 'cat' && a.dataset.k === ck)) && !edOk()) return true;
    if (m === 'prev') go(cur() - 1);
    else if (m === 'next') go(cur() + 1);
    else if (m === 'find') findSheet();
    else if (m === 'cat') { const k = a.dataset.k; if (k === ck) catSheet(k); else { ck = k; curId = ''; tgt = 0; paint(); } }
    else if (m === 'newcat') { const f = a.dataset.for || ''; api.sheet(`<h3 class="wd-st">＋ Nayi category</h3><form class="mk-form" data-form="mknew" data-for="${esc(f)}"><label>Naam<input name="k" id="mkNew" placeholder="Maslan: Masale" maxlength="40" autocomplete="off"></label><button type="submit" class="wd-main">${f && it ? `➕ Banao aur "${esc(it.n)}" is mein rakho` : '➕ Category banao'}</button></form><p class="wd-note">Sirf website ki category — POS mein kuch nahi badalta.</p>`); setTimeout(() => { const t = $('mkNew'); if (t) { try { t.focus(); } catch {} } }, 60); }
    else if (m === 'mv') { if (it) move(it.id, a.dataset.k); }
    else if (m === 'pic') picSheet();
    else if (m === 'ds') dsSheet();
    else if (m === 'dsdel') { if (it) setDs(it.id, ''); }
    else if (m === 'hide') { if (it) { const id = it.id, was = !!w.racks.hide[id]; if (was) delete w.racks.hide[id]; else w.racks.hide[id] = 1; w.rkIds.add(id); w.ok.delete(id); w.err.delete(id);
      toast(was ? `👁 "${it.n}" ab website par dikhegi` : `🙈 "${it.n}" website se chhup gayi`, () => { const x = api.W(); if (was) x.racks.hide[id] = 1; else delete x.racks.hide[id]; x.rkIds.add(id); api.save(); }); api.save(); } }
    else if (m === 'pk') pkSheet();
    else if (m === 'pkq') pkTick(Number(a.dataset.q));
    else if (m === 'catmv') { const k = a.dataset.k; api.moveRack(k, Number(a.dataset.d)); catSheet(k); const el = $('mkChips'); if (el) { const x = el.querySelector('.is-in'); if (x) { try { x.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch {} } } }
    else if (m === 'cathide') { const k = a.dataset.k; if (w.racks.hc[k]) delete w.racks.hc[k]; else w.racks.hc[k] = 1; api.save(); catSheet(k); }
    else if (m === 'jump') { const x = byId(a.dataset.id); api.sheetClose(); if (x) { ck = x.c; curId = x.id; lsig = ''; paint(); } }
    else if (m === 'undo') { const u = undo; undo = null; const t = $('mkToast'); if (t) t.hidden = true; if (u) u(); }
    return true;
  }
  function submit(f) {
    const w = W(), kind = f.dataset.form;
    if (kind === 'mknew') newCat(f.elements.k.value, f.dataset.for || '');
    else if (kind === 'mkds') setDs(f.dataset.id, f.elements.d.value);
    else if (kind === 'mkren') { const k = f.dataset.k, v = String(f.elements.n.value || '').replace(/\s+/g, ' ').trim().slice(0, 40), u = String(f.elements.u.value || '').trim().slice(0, 40);
      if (v && v !== api.title(k)) w.racks.cn[k] = v; else delete w.racks.cn[k];
      if (u) w.racks.ur[k] = u; else delete w.racks.ur[k];
      api.sheetClose(); toast('💾 Category ka naam save'); api.save(); }
  }
  let qT = 0;
  function input(e) { if (e.target.id !== 'mkQ') return false; sq = e.target.value; clearTimeout(qT); qT = setTimeout(() => { const l = $('mkQL'); if (l) l.innerHTML = findList(); }, 120); return true; }

  addEventListener('resize', () => { if (root && root.isConnected) fit(); });
  return { paint, click, submit, input, menu, fit, state: () => ({ ck, curId, n: N(), cats: C.map(c => c.k) }) };
}
