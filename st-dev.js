// st-dev.js v1.0 (9 Dec 2026) — 👥 MULAZIM SCREEN = PEHLE DEVICES
// Malik: "es screen se jo tasveer 2 or 3 ma ha sab hata do · seedha devices open hon · device par click se baqi permission on / band karne wali window khule, waha se kaam karein".
// Yeh file sirf list ka HTML banati hai (data stList / stDev, save, clicks sab app.js mein pehle jaise). Device par tap = data-st-one (us larke ki window),
// ✕ = wahi purana data-st-dev (pehle poochhta hai). Device nahi / band larke = neeche chhote chips (data-st-sh), naam par tap = wahi window. AI NAHI.
const live = t => Date.now() - Number(t || 0) < 12 * 60000;
const uaIcon = ua => /Windows|Macintosh|Linux x86/i.test(ua || '') ? '💻' : '📱';
const uaName = ua => { const u = String(ua || ''); const os = /Windows/i.test(u) ? 'Windows PC' : /iPhone/i.test(u) ? 'iPhone' : /iPad/i.test(u) ? 'iPad' : /Android/i.test(u) ? 'Android' : /Macintosh/i.test(u) ? 'Mac' : 'Device'; const br = /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : ''; return os + (br ? ' · ' + br : ''); };
const low = s => String(s ?? '').toLowerCase();

// c = { list: stList, devs: stDev, q, show: '' | 'nodev' | 'off', esc, ago }
export function sdListHTML(c) {
  const E = s => c.esc(String(s ?? '')), list = Array.isArray(c.list) ? c.list : [], devs = Array.isArray(c.devs) ? c.devs : [];
  const byId = new Map(list.map(s => [s.id, s]));
  const q = String(c.q || '').trim(), toks = low(q).split(/\s+/).filter(Boolean), qd = q.replace(/[\s-]/g, '');
  const hitStaff = st => { if (!q) return true; const ph = String(st?.phone || '').replace(/\D/g, ''); if (/^\d{3,}$/.test(qd) && ph.includes(qd)) return true; const n = low(st?.name); return toks.every(t => n.includes(t)); };
  const hitDev = (d, st) => { if (!q) return true; if (st && hitStaff(st)) return true; const hay = [d.name, d.dn, d.id, String(d.id || '').replace(/-/g, '')].map(low).join(' '); return toks.every(t => hay.includes(t)); };
  const rows = devs.filter(d => { const st = byId.get(d.staffId); return !(st && st.active === false) && hitDev(d, st); })
    .slice().sort((a, b) => Number(b.seen || 0) - Number(a.seen || 0));
  const allOn = devs.filter(d => { const st = byId.get(d.staffId); return !(st && st.active === false); });
  const nodev = list.filter(st => st.active !== false && !devs.some(d => d.staffId === st.id)), off = list.filter(st => st.active === false);
  const nodevQ = nodev.filter(hitStaff), offQ = off.filter(hitStaff);
  const row = d => { const st = byId.get(d.staffId), on = live(d.seen), nm = st ? st.name : (d.name || 'Mulazim');
    return `<div class="sd-row${on ? ' on' : ''}${st ? '' : ' orph'}" data-st-one="${E(st ? st.id : '')}" role="button" tabindex="0"><span class="sd-ic">${uaIcon(d.ua)}</span><span class="sd-tx"><b>${E(nm)}${d.dn ? ` <u>${E(d.dn)}</u>` : ''}${st ? '' : ' <u class="w">mulazim list mein nahi</u>'}</b><small>${on ? '🟢 abhi chalu' : '⚪ ' + E(c.ago(d.seen))} · ${E(d.id)} · ${E(uaName(d.ua))}</small></span>${st ? '<span class="sd-go">›</span>' : ''}<button type="button" class="sd-x" data-st-dev="${E(d.id)}" title="Hatao">✕</button></div>`; };
  const names = (l, cls) => `<div class="sd-names">${l.map(st => `<button type="button" class="sd-nm${cls}" data-st-one="${E(st.id)}">${E(st.name || '?')}</button>`).join('')}</div>`;
  const openNo = c.show === 'nodev' || (!!q && nodevQ.length > 0), openOff = c.show === 'off' || (!!q && offQ.length > 0);
  const liveN = allOn.filter(d => live(d.seen)).length;
  let h = `<div class="sd-head"><span>📱 Kul <b>${allOn.length}</b> device${liveN ? ` · 🟢 ${liveN} chalu` : ''}</span>${q ? `<span>${rows.length + nodevQ.length + offQ.length} mile</span>` : ''}</div>`;
  h += `<div class="sd-list">${rows.length ? rows.map(row).join('') : `<p class="sd-none">${q ? `Koi device nahi mila — "${E(q)}"` : list.length ? 'Abhi kisi mulazim ka device jura hua nahi — neeche "📵 Device nahi" mein naam dabayein → 📱 Device jorein.' : 'Abhi koi mulazim nahi — upar "➕ Naya" dabayein.'}</p>`}</div>`;
  if (nodev.length || off.length) {
    h += `<div class="sd-more">${nodev.length ? `<button type="button" class="${openNo ? 'is-in' : ''}" data-st-sh="nodev">📵 Device nahi <i>${q ? nodevQ.length + '/' : ''}${nodev.length}</i></button>` : ''}${off.length ? `<button type="button" class="${openOff ? 'is-in' : ''}" data-st-sh="off">⛔ Band <i>${q ? offQ.length + '/' : ''}${off.length}</i></button>` : ''}</div>`;
    if (openNo && (q ? nodevQ : nodev).length) h += names(q ? nodevQ : nodev, '');
    if (openOff && (q ? offQ : off).length) h += names(q ? offQ : off, ' off');
  }
  return h;
}
export const _t = { live, uaName };
