// awaz-cut.js — v2.409.0: 🎧 MERI BAATEIN app ke andar suno — KHAMOSHI KATI hui (sirf malik).
// Malik (30 Nov): "jo recordings hain un ka poora data apps mein · jahan awaz na ho wo kaat di jaye, jahan awaz ho only wohi aaye ·
//   ek awaz ka cut piece (10 / 15 minute ka) aur neeche us ka khulasa".
// Raasta: malik ka Google Apps Script (awaz-gas.js v1.1 doGet, sahi chaabi par) Drive se recording deta hai → yahan phone mein
//   awaz naap kar (har 50 ms ki loudness) khamosh hisse nikal kar NAYI chhoti WAV banti hai (16 kHz mono — baat ke liye kaafi) →
//   IndexedDB 'nt-aw' mein aakhri 10 (dobara foran). AI NAHI — sirf awaz ki oonch-neech ka hisaab. Asal file Drive / phone par waisi hi.
// v2.415.0 (malik 30 Nov: 'cutting wala piece auto'): awaz.js khirki khulte hi nayi recordings peeche kaat-ti hai — ek hi recording do dafa
//   saath maangi jaye (peeche wali + ▶) to EK hi download (FLY); khamosh nikli recording bhi yaad (dobara download nahi).
const DB = 'nt-aw', ST = 'cut', KEEP = 10;

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { try { r.result.createObjectStore(ST); } catch {} };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
export async function cacheGet(id) {
  try {
    const d = await idb();
    return await new Promise(ok => { const q = d.transaction(ST).objectStore(ST).get(String(id)); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); });
  } catch { return null; }
}
async function cachePut(id, v) {
  try {
    const d = await idb();
    await new Promise(ok => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).put(v, String(id)); t.oncomplete = ok; t.onerror = ok; t.onabort = ok; });
    // aakhri KEEP rakho — purani (sab se pehle suni) hatao
    const all = await new Promise(ok => {
      const L = [], c = d.transaction(ST).objectStore(ST).openCursor();
      c.onsuccess = () => { const x = c.result; if (!x) return ok(L); L.push([x.key, Number(x.value?.at) || 0]); x.continue(); };
      c.onerror = () => ok(L);
    });
    if (all.length > KEEP) {
      all.sort((a, b) => a[1] - b[1]);
      const t = d.transaction(ST, 'readwrite'), s = t.objectStore(ST);
      all.slice(0, all.length - KEEP).forEach(([k]) => { try { s.delete(k); } catch {} });
    }
  } catch {}
}

// ---------- 🔇 khamoshi dhoondo (pure — node test) ----------
// x = mono samples, sr = sample rate. Wapas: [[shuru, aakhir] seconds…] sirf jahan baat / awaz ho.
export function findSegs(x, sr, o = {}) {
  const F = o.frame || 0.05, fr = Math.max(1, Math.round(sr * F)), n = Math.floor(x.length / fr), dur = x.length / sr;
  if (n < 4) return { segs: dur > 0 ? [[0, dur]] : [], why: 'chhoti' };
  const db = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; const b = i * fr; for (let j = 0; j < fr; j++) { const v = x[b + j]; s += v * v; } db[i] = 10 * Math.log10(s / fr + 1e-12); }
  const so = Array.from(db).sort((a, b) => a - b), pct = p => so[Math.min(n - 1, Math.max(0, Math.floor(p * (n - 1))))];
  const floor = pct(0.15), hi = pct(0.97);
  if (hi < (o.dead ?? -52)) return { segs: [], why: 'khamosh', floor, hi };          // poori recording chup
  if (hi - floor < 6) return { segs: [[0, dur]], why: 'ek-jaisi', floor, hi };        // farq hi nahi — kuch mat kaato
  const thr = floor + Math.max(6, (hi - floor) * (o.k ?? 0.33));
  const runs = []; let st = -1;
  for (let i = 0; i <= n; i++) {
    const on = i < n && db[i] >= thr;
    if (on && st < 0) st = i;
    if (!on && st >= 0) { runs.push([st * F, i * F]); st = -1; }
  }
  const GAP = o.gap ?? 1.0, MIN = o.min ?? 0.25, PAD = o.pad ?? 0.3;
  const m = [];
  for (const r of runs) { const l = m[m.length - 1]; if (l && r[0] - l[1] < GAP) l[1] = r[1]; else m.push([r[0], r[1]]); }
  const segs = [];
  for (const r of m) {
    if (r[1] - r[0] < MIN) continue;   // tak / khatak
    const a = Math.max(0, r[0] - PAD), b = Math.min(dur, r[1] + PAD), l = segs[segs.length - 1];
    if (l && a <= l[1]) l[1] = b; else segs.push([a, b]);
  }
  const kept = segs.reduce((s, r) => s + r[1] - r[0], 0);
  if (kept < 1) return { segs: [], why: 'khamosh', floor, hi, thr };
  return { segs, why: '', floor, hi, thr };
}

// ---------- 🎚 kati hui awaz → WAV 16-bit mono (pure) ----------
export function wavOf(x, sr, segs) {
  const fade = Math.round(sr * 0.012), gapN = Math.round(sr * 0.12);
  let total = 0; segs.forEach((s, i) => { total += Math.max(0, Math.round(s[1] * sr) - Math.round(s[0] * sr)) + (i ? gapN : 0); });
  const buf = new ArrayBuffer(44 + total * 2), v = new DataView(buf);
  const w4 = (o, s) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w4(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); w4(8, 'WAVE'); w4(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w4(36, 'data'); v.setUint32(40, total * 2, true);
  let o = 44;
  segs.forEach((s, si) => {
    if (si) o += gapN * 2;   // jor par chhota sa waqfa (0.12 s) — baat aapas mein na chipke
    const a = Math.round(s[0] * sr), b = Math.min(x.length, Math.round(s[1] * sr)), L = b - a;
    for (let i = 0; i < L; i++) {
      let g = 1; if (i < fade) g = i / fade; else if (L - i < fade) g = (L - i) / fade;   // jor par 'tak' na aaye
      const val = Math.max(-1, Math.min(1, x[a + i] * g));
      v.setInt16(o, val < 0 ? val * 0x8000 : val * 0x7fff, true); o += 2;
    }
  });
  return new Uint8Array(buf);
}

const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
export const fmt = s => { s = Math.max(0, Math.round(Number(s) || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };

// ---------- 📥 lao + kaato ----------
// wu = Apps Script ka web app link, key = khufia chaabi. step(msg) = haal. Wapas {blob, dur, kept, segs, cut, why, cached}
const FLY = new Map();   // v2.415.0: id -> {p, steps} — chalti kataai
export function cutAudio(o) {
  const f = FLY.get(o.id);
  if (f) { if (o.step) f.steps.add(o.step); return f.p; }
  const steps = new Set(o.step ? [o.step] : []);
  const p = cutOne({ ...o, step: m => steps.forEach(s => { try { s(m); } catch {} }) }).finally(() => FLY.delete(o.id));
  FLY.set(o.id, { p, steps });
  return p;
}
export const cutBusy = id => FLY.has(id);
async function cutOne({ id, wu, key, step }) {
  const say = m => { try { step?.(m); } catch {} };
  const old = await cacheGet(id);
  if (old?.blob || (old && old.cut && !old.blob)) return { ...old, cached: true };   // v2.415.0: khamosh bhi yaad
  if (!wu) throw Error('Web app ka link nahi — ⋮ → ⚙️ Setup ⑥');
  say('⏳ Drive se awaz aa rahi hai…');
  const u = new URL(wu); u.searchParams.set('id', id); u.searchParams.set('k', key || ''); u.searchParams.set('t', Date.now());
  let j;
  try { const r = await fetch(u.toString(), { cache: 'no-store', redirect: 'follow' }); j = await r.json(); }
  catch (e) { throw Error('Script se rabta nahi (' + (e?.message || e) + ') — Setup ⑥ ka link / Deploy (Anyone) dekhein'); }
  if (!j?.ok) throw Error('Script: ' + (j?.e || 'jawab nahi'));
  say('✂️ Khamoshi kaat rahe hain…');
  const raw = b64u8(j.b), mime = j.m || 'audio/aac';
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let res = null;
  if (OAC) {
    try {
      const sr = raw.length > 15e6 ? 8000 : 16000, ctx = new OAC(1, sr, sr);
      const ab = await ctx.decodeAudioData(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
      let x = ab.getChannelData(0);
      if (ab.numberOfChannels > 1) { const y = new Float32Array(x.length); for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < y.length; i++) y[i] += d[i] / ab.numberOfChannels; } x = y; }
      const f = findSegs(x, ab.sampleRate), dur = x.length / ab.sampleRate;
      if (!f.segs.length) res = { blob: null, dur, kept: 0, segs: [], cut: true, why: f.why || 'khamosh' };
      else {
        const kept = f.segs.reduce((s, r) => s + r[1] - r[0], 0);
        res = { blob: new Blob([wavOf(x, ab.sampleRate, f.segs)], { type: 'audio/wav' }), dur, kept, segs: f.segs, cut: true, why: f.why };
      }
    } catch (e) { res = null; console.warn('awaz kat nahi saki', e); }
  }
  if (!res) res = { blob: new Blob([raw], { type: mime }), dur: 0, kept: 0, segs: null, cut: false, why: 'format' };   // kaat na saki — poori chalao
  const v = { ...res, at: Date.now() };
  await cachePut(id, v);
  return v;
}
export async function ping(wu, key) {
  const u = new URL(wu); u.searchParams.set('ping', '1'); u.searchParams.set('k', key || ''); u.searchParams.set('t', Date.now());
  const r = await fetch(u.toString(), { cache: 'no-store', redirect: 'follow' }); return r.json();
}
