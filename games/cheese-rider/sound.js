// Voices, effects and music.
let ctx, out, tune, music = null, wanted = null, muted = false; const cache = {}, fx = {};
const get = u => cache[u] ||= fetch(u).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null);
export function wake() { // phones only allow sound after a tap
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination); tune = ctx.createGain(); tune.gain.value = .3; tune.connect(out); for (const n of ['hop', 'land', 'fall', 'hiss', 'roll', 'flap', 'cheer', 'goal', 'tap']) get(`sfx/${n}.mp3`).then(b => { fx[n] = b; }); if (wanted) song(wanted); }
  if (ctx.state !== 'running') ctx.resume();
}
const start = (b, g, rate = 1, to = out, loop = false) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; s.loop = loop; s.playbackRate.value = rate; v.gain.value = g; s.connect(v).connect(to); s.start(); return s; };
export const sfx = (n, g = .5, rate = 1) => { if (ctx && fx[n]) start(fx[n], g, rate); };
export async function song(n) { wanted = n; if (!ctx || music?.n === n) return; const old = music; music = { n }; const mine = music; const b = await get(`sfx/${n}.mp3`); old?.s?.stop(); if (music === mine && b) mine.s = start(b, 1, 1, tune, true); }
let line = null;
export const ready = key => { if (ctx) get(`voice/${key}.mp3`); };
export async function speak(key) { hush(); if (!ctx) return; const mine = line = {}; const b = await get(`voice/${key}.mp3`); if (line === mine && b) { mine.s = start(b, 1); tune.gain.setTargetAtTime(.13, ctx.currentTime, .1); mine.s.onended = () => { if (line === mine) tune.gain.setTargetAtTime(.3, ctx.currentTime, .4); }; } }
export function hush() { try { line?.s?.stop(); } catch {} line = null; if (ctx) tune.gain.setTargetAtTime(.3, ctx.currentTime, .3); }
export function mute(on) { muted = on; if (ctx) out.gain.value = on ? 0 : 1; }
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
