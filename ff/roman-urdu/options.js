'use strict';
const B = typeof browser !== 'undefined' ? browser : chrome;
const $ = (id) => document.getElementById(id);

function clean(k) {
  // Google ki key ki shakal badalti rehti hai ('AQ.' wali mein nuqta) — sirf quote / jagah / nayi line hatao
  return String(k || '').trim().replace(/^["'`]+|["'`]+$/g, '').replace(/\s+/g, '');
}
function say(el, cls, txt) { el.className = 'st ' + cls; el.textContent = txt; }

async function load() {
  const s = await B.storage.local.get(['key', 'auto', 'chip', 'use', 'model']);
  const k = String(s.key || '');
  say($('kst'), k ? 'ok' : 'wait', k ? '✅ Key lagi hai (…' + k.slice(-4) + ')' : '⏳ Abhi key nahi lagi');
  $('auto').checked = !!s.auto;
  $('chip').checked = s.chip !== false;
  const d = new Date().toISOString().slice(0, 10);
  const u = s.use && s.use.d === d ? s.use : { n: 0, r: 0 };
  $('use').textContent = 'Tarjume: ' + u.n + ' · Google ko bheje: ' + u.r + (s.model ? ' · model: ' + s.model : '');
}

$('paste').addEventListener('click', async () => {
  try { const t = await navigator.clipboard.readText(); if (t) $('key').value = clean(t); else say($('kst'), 'wait', 'Clipboard khali hai'); }
  catch (e) { say($('kst'), 'wait', 'Khane ko lamba daba kar Paste karein'); $('key').focus(); }
});

$('save').addEventListener('click', async () => {
  const k = clean($('key').value);
  if (k.length < 20) { say($('kst'), 'bad', '✕ Key poori nahi lagti — dobara paste karein'); return; }
  await B.storage.local.set({ key: k });
  $('key').value = '';
  say($('kst'), 'wait', '⏳ Google se jaanch ho rahi hai…');
  const r = await B.runtime.sendMessage({ a: 'test' }).catch((e) => ({ err: 'x', msg: String(e && e.message || e) }));
  if (r && r.ok && r.tr && r.tr[0]) say($('kst'), 'ok', '✅ Chal gaya (…' + k.slice(-4) + '): "' + r.tr[0] + '"');
  else say($('kst'), 'bad', '✕ ' + ((r && r.msg) || 'Jaanch nahi hui'));
  load();
});

$('del').addEventListener('click', async () => {
  await B.storage.local.remove('key');
  say($('kst'), 'wait', 'Key hata di');
});

$('auto').addEventListener('change', (e) => B.storage.local.set({ auto: e.target.checked }));
$('chip').addEventListener('change', (e) => B.storage.local.set({ chip: e.target.checked }));
$('clear').addEventListener('click', async () => {
  await B.runtime.sendMessage({ a: 'clear' }).catch(() => {});
  say($('cst'), 'ok', '✅ Saaf');
});

load();
