// vid-voice.js  v1.1 (2026-12-09, app v2.471.0 — v1.0 ka msedge-tts 1.3.4 Microsoft ne rok diya: 'Connect Error'; ab apna folder vv-mods + msedge-tts 2.1.1 (Sec-MS-GEC))  · v1.0 (2026-12-09, app v2.470.0) — 🎬 TIKTOK / FEATURE VIDEO KI URDU AWAAZ (wa-parchi ke andar chalta hai, wohi msedge-tts)
//   Malik (9 Dec): "jo videos upar bani thi un mein hi awaaz aur Urdu captions add kar do, saath hi upload bhi".
//   Claude (device bridge) C:\khata-sync\vid-voice\in\<naam>.json likhta hai {v: 'm' | 'f', t: 'Urdu jumla', r: '+0%'}
//   -> PC Microsoft Edge ki muft awaaz (ur-PK Asad / Uzma, BANI HUI — kisi asal insaan ki naqal nahi) se
//   -> vid-voice\out\<naam>.mp3 + <naam>.res.json {ok, sz, ms, v} (ghalti = {ok: 0, err}). Input file mit jati hai.
//   Sirf local folder — Firestore / rules / internet ka koi naya darwaza nahi. AI NAHI (jumla Claude ne likha, awaaz Edge TTS).
'use strict';
const fs = require('fs'), path = require('path'), { exec } = require('child_process');
const PKG = 'msedge-tts@2.1.1';   // 1.3.4 (wa-mods) ab Microsoft se nahi jurta — naye wale mein Sec-MS-GEC token
const VOICES = { m: 'ur-PK-AsadNeural', f: 'ur-PK-UzmaNeural' };
const NAME_RE = /^[A-Za-z0-9_-]{1,60}$/, MAX_T = 700, MAX_RUN = 40;
function start({ DIR, MODS, log = () => {}, within }) {
  if (!DIR || !MODS) return;
  const IN = path.join(DIR, 'vid-voice', 'in'), OUT = path.join(DIR, 'vid-voice', 'out');
  try { fs.mkdirSync(IN, { recursive: true }); fs.mkdirSync(OUT, { recursive: true }); } catch (e) { log('✕ vid-voice folder: ' + e.message); return; }
  let TTSM = null, busy = false, busyAt = 0, instAt = 0, inst = false;
  const W = (p, ms, why) => within ? within(p, ms, why) : p;
  const VM = path.join(DIR, 'vv-mods');   // APNA folder — npm install kabhi C:\khata-sync mein nahi (firebase-admin / mssql mit jate)
  function load() {
    if (TTSM) return true;
    try { TTSM = require(require.resolve('msedge-tts', { paths: [VM] })); const v = (() => { try { return require(path.join(VM, 'node_modules', 'msedge-tts', 'package.json')).version; } catch { return '?'; } })(); log('📦 video awaaz: msedge-tts ' + v + ' tayyar'); return true; } catch {}
    if (inst || Date.now() - instAt < 10 * 60000) return false;
    inst = true; instAt = Date.now();
    try { fs.mkdirSync(VM, { recursive: true }); const pj = path.join(VM, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: 'vv-mods', private: true, version: '1.0.0' })); } catch (e) { inst = false; log('✕ vv-mods folder: ' + e.message); return false; }
    log('📦 video awaaz ka package (' + PKG + ') vv-mods mein install ho raha hai…');
    exec('npm install ' + PKG + ' --no-audit --no-fund --loglevel=error', { cwd: VM, windowsHide: true, timeout: 5 * 60000, maxBuffer: 8 << 20 }, er => { inst = false; log(er ? '✕ ' + PKG + ': ' + String(er.message).split(/\r?\n/)[0].slice(0, 140) : '📦 ' + PKG + ' aa gaya'); if (!er) setTimeout(tick, 1000); });
    return false;
  }
  async function mp3(text, voice, rate) {
    const { MsEdgeTTS, OUTPUT_FORMAT } = TTSM, tts = new MsEdgeTTS();
    await W(tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3), 20000, 'awaz setup');
    const opt = /^[+-]\d{1,2}%$/.test(String(rate || '')) ? { rate: String(rate) } : undefined;
    const r = opt ? tts.toStream(text, opt) : tts.toStream(text), st = r && r.audioStream ? r.audioStream : r;
    const bufs = []; await W(new Promise((ok, no) => { st.on('data', c => bufs.push(c)); st.on('end', ok); st.on('close', ok); st.on('error', no); }), 45000, 'awaz banna');
    try { tts.close && tts.close(); } catch {}
    const b = Buffer.concat(bufs); if (b.length < 2000) throw Error('awaz khali'); return b;
  }
  const res = (n, o) => { try { fs.writeFileSync(path.join(OUT, n + '.res.json'), JSON.stringify(Object.assign({ at: Date.now() }, o))); } catch {} };
  async function one(f) {
    const n = f.replace(/\.json$/i, ''), p = path.join(IN, f);
    let d = null; try { d = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { d = null; }
    try { fs.unlinkSync(p); } catch {}
    if (!NAME_RE.test(n)) return;
    const t = String((d && d.t) || '').replace(/[\r\n\u0001]+/g, ' ').trim().slice(0, MAX_T), voice = VOICES[d && d.v] || VOICES.f;
    if (!t) { res(n, { ok: 0, err: 'jumla khali' }); return; }
    const t0 = Date.now();
    try { const b = await mp3(t, voice, d && d.r); fs.writeFileSync(path.join(OUT, n + '.mp3'), b); res(n, { ok: 1, sz: b.length, ms: Date.now() - t0, v: voice }); log(`🎬 video awaaz: ${n} (${Math.round(b.length / 1000)} KB)`); }
    catch (e) { const m = String((e && e.message) || e).slice(0, 160); res(n, { ok: 0, err: m }); log('✕ video awaaz ' + n + ': ' + m); }
  }
  const tick = async () => {
    if (busy) { if (Date.now() - busyAt > 5 * 60000) busy = false; else return; }
    let fl = []; try { fl = fs.readdirSync(IN).filter(x => /\.json$/i.test(x)).sort().slice(0, MAX_RUN); } catch { return; }
    if (!fl.length) return;
    if (!load()) return;   // package abhi nahi — files wahin rehti hain, install ke baad khud
    busy = true; busyAt = Date.now();
    try { for (const f of fl) { busyAt = Date.now(); await one(f); } } catch (e) { log('✕ video awaaz: ' + ((e && e.message) || e)); } finally { busy = false; }
  };
  setInterval(() => tick(), 5000); setTimeout(() => tick(), 3000);
  log('🎬 video ki Urdu awaaz tayyar (vid-voice\\in)');
}
module.exports = { start, VOICES };
