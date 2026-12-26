// Voices, effects and music.
let held = false, muted = false;
let ctx, out, tune, talk, noise, vol = { music: .7, voice: 1, fx: .8 }, low = 1, music = null, wanted = null; const cache = {}, fx = {};
const get = u => cache[u] ||= fetch(u).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null);
export function wake() { // phones only allow sound after a tap
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination); [tune, talk, noise] = [0, 0, 0].map(() => { const g = ctx.createGain(); g.connect(out); return g; }); volumes(vol); for (const n of ['hop', 'land', 'fall', 'hiss', 'roll', 'flap', 'cheer', 'goal', 'tap', 'rattle', 'slam', 'splat', 'squeak', 'wobble', 'bump']) get(`sfx/${n}.mp3`).then(b => { fx[n] = b; }); if (wanted) song(wanted); }
  if (ctx.state !== 'running' && !held) ctx.resume();
}
const start = (b, g, rate = 1, to = out, loop = false) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; s.loop = loop; s.playbackRate.value = rate; v.gain.value = g; s.connect(v).connect(to); s.start(); return s; };
export const sfx = (n, g = .5, rate = 1) => { if (ctx && fx[n]) start(fx[n], g, rate, noise); };
const bed = () => .43 * vol.music * low, level = (k = 1) => { if (ctx) tune.gain.setTargetAtTime(bed() * k, ctx.currentTime, .12); };
export function volumes(o) { vol = { music: o.music, voice: o.voice, fx: o.fx }; if (!ctx) return; talk.gain.value = vol.voice; noise.gain.value = vol.fx * 1.25; level(); }
export function duck(on) { low = on ? .35 : 1; level(); }
export async function song(n) { wanted = n; if (!ctx || music?.n === n) return; const old = music; music = { n }; const mine = music; const b = await get(`sfx/${n}.mp3`); old?.s?.stop(); if (music === mine && b) mine.s = start(b, 1, 1, tune, true); }
let line = null;
export const ready = key => { if (ctx) get(`voice/${key}.mp3`); };
export async function speak(key) { hush(); if (!ctx) return; const mine = line = {}; const b = await get(`voice/${key}.mp3`); if (line === mine && b) { mine.s = start(b, 1, 1, talk); level(.42); mine.s.onended = () => { if (line === mine) level(); }; } }
export function hush() { try { line?.s?.stop(); } catch {} line = null; level(); }
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden || held ? ctx.suspend() : ctx.resume(); });
// For a site that shows the game inside its own page: its mute button, and holding everything while the game rests.
export function hold(on) { held = on; if (ctx) on ? ctx.suspend() : ctx.resume(); }
export function mute(on) { muted = on; if (ctx) out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, .02); }
