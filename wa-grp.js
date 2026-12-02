// wa-grp.js — v2.430.0: 👥 WHATSAPP GROUP CHUNNE KA EK CHIP (malik 2 Dec 2026: "gate pass par transfer note ke liye group chunne ka option — group chunein, us mein jaye ·
//   purchase bill bhi group mein PDF"). Gate pass (gate-wa.js) · Transfer note (tnwa.js) · Purchase (purwa.js) teeno isi se: ek chhota chip, dabao = neeche list
//   (bank account chip jaisa — chips ki qatar nahi). List = PC wa-out (dukan ka Business number) jin groups mein hai (blueAccess/waOutGroups, 🔄 = waOutGroupsReq).
//   Har screen apna data-<pfx>-* sunti hai: -gdd (chip) · -gp="<jid>" (chuna; khali = group nahi) · -gref (🔄). AI nahi.
let G = null, off = null;
const subs = new Set();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ph = p => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('92')) d = '0' + d.slice(2); return d.replace(/^(\d{4})(\d+)$/, '$1-$2'); };
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - Number(ms || 0)) / 60000)); return m < 1 ? 'abhi' : m < 60 ? m + ' min pehle' : m < 1440 ? Math.floor(m / 60) + ' ghante pehle' : Math.floor(m / 1440) + ' din pehle'; };
export const grpOk = g => /^[0-9]{6,30}(-[0-9]{6,20})?@g\.us$/.test(String(g || ''));
export function grpRows() { try { return (JSON.parse(String((G && G.j) || '[]')) || []).filter(r => Array.isArray(r) && grpOk(r[0])); } catch { return []; } }
export function grpName(g, fallback = '') { const r = grpRows().find(x => x[0] === g); return String((r && r[1]) || fallback || 'Group').slice(0, 60); }
// list sunna — jab tak koi screen khuli ho; aakhri band ho to listener bhi band
export function grpWatch(cloud, cb) {
  if (cb) subs.add(cb);
  if (!off && cloud && cloud.listenWaOutGroups) { try { off = cloud.listenWaOutGroups(s => { G = s; for (const f of subs) { try { f(); } catch {} } }); } catch { off = null; } }
  return () => { if (cb) subs.delete(cb); if (!subs.size && off) { try { off(); } catch {} off = null; } };
}
export async function grpRefresh(cloud) { await cloud.reqWaOutGroups(); }
function stLine() {
  const n = grpRows().length;
  if (!G) return '⏳ Groups ki list abhi PC se nahi aayi — 🔄 dabayein (dukan ka Business number PC se juda ho)';
  if (G.err) return '⚠ List: ' + G.err;
  return `${n} group · ${ago(G.at)}${G.me ? ` · group mein dukan ka Business number ${ph(G.me)} hona chahiye` : ''}${n ? '' : ' — Business number ko group mein add karein, phir 🔄'}`;
}
// chip + (khula ho to) neeche list. g = chuna hua jid, gn = us ka purana naam (list mein na mile tab)
export function grpHTML(pfx, g, gn, open, hint = '') {
  const R = grpRows(), cur = R.find(r => r[0] === g), nm = cur ? cur[1] : (gn || (g ? 'Group' : ''));
  const chip = `<button type="button" class="wgp-chip${g ? ' is-in' : ''}" data-${pfx}-gdd="1" aria-expanded="${open ? 'true' : 'false'}"><span class="wgp-i">👥</span><span class="wgp-t"><b>${g ? esc(nm) : 'Group chunein'}</b><small>${g ? 'paigham sirf is group mein' : (hint || 'abhi group nahi — numbers par')}</small></span><em>▾</em></button>`;
  if (!open) return `<div class="wgp">${chip}</div>`;
  const rows = R.map(r => `<button type="button" class="wgp-r${r[0] === g ? ' is-in' : ''}" data-${pfx}-gp="${esc(r[0])}"><b>${esc(r[1] || r[0])}</b><small>${Number(r[2]) || 0} log${r[3] ? ' · 🔒 sirf admin bhej sakte' : ''}</small>${r[0] === g ? '<i>✓</i>' : ''}</button>`).join('');
  const miss = g && !cur ? `<button type="button" class="wgp-r is-in" data-${pfx}-gp="${esc(g)}"><b>${esc(nm)}</b><small>list mein nahi — 🔄 dabayein</small><i>✓</i></button>` : '';
  return `<div class="wgp">${chip}<div class="wgp-drop">${miss}${rows}${g ? `<button type="button" class="wgp-r wgp-x" data-${pfx}-gp=""><b>✕ Group nahi</b><small>wapas numbers par</small></button>` : ''}<button type="button" class="wgp-r wgp-ref" data-${pfx}-gref="1"><b>🔄 Groups ki list dobara</b></button><p class="wgp-st">${esc(stLine())}</p></div></div>`;
}
