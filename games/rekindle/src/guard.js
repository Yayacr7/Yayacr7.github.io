// Keeps the game alive when the graphics are not: picks graphics a computer can really draw, notices when the picture has died or gone black,
// says so in plain words, and starts again in a lighter mode at the same place. Nothing in here draws anything.
const KEY = 'rekindle.graphics', BACK = 'rekindle.resume', ASKED = 'rekindle.asked', ORDER = ['safe', 'low', 'medium', 'high'];
const read = (s, k) => { try { return JSON.parse(s().getItem(k)) ?? {}; } catch { return {}; } }, write = (s, k, v) => { try { v ? s().setItem(k, JSON.stringify(v)) : s().removeItem(k); } catch { /* private window: the choice lasts for this visit only */ } };
const local = () => localStorage, session = () => sessionStorage;

/** What the browser says is doing the drawing, or null when it has no WebGL 2 at all. */
export function drawnBy() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return null; const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return null; }
}
/** Graphics for a computer, from the name of its graphics card. No card at all (the processor draws every dot) needs the Safe picture. */
export function tierFor(name, touch = false) {
  if (/swiftshader|llvmpipe|softpipe|lavapipe|software|basic render|microsoft basic|virgl|vmware|svga3d|virtualbox|parallels/i.test(name ?? '')) return 'safe';
  if (touch || /intel(?!.*\barc\b)|radeon(\(tm\))? (graphics|vega)|vega \d+ graphics|mali|adreno|powervr|videocore|geforce (gt )?[2-7]\d\dm?\b/i.test(name ?? '')) return 'low';
  return 'medium';
}
export const lighter = (a, b) => ORDER[Math.min(ORDER.indexOf(a), ORDER.indexOf(b))] ?? a;
export const below = (t) => ORDER[Math.max(0, ORDER.indexOf(t) - 1)];

/** What this device has shown it can do. */
export const memory = {
  get most() { const t = read(local, KEY).most; return ORDER.includes(t) ? t : 'high'; },
  limit(t) { write(local, KEY, { most: lighter(t, this.most) }); }, forget() { write(local, KEY, null); write(session, BACK, null); },
  /** Asked about slow graphics already? Once a visit is enough, reloads included. */
  get asked() { return !!read(session, ASKED).yes; }, ask() { write(session, ASKED, { yes: 1 }); },
  /** Where to start again, once, after a restart. */
  leave(v) { write(session, BACK, v); }, back() { const v = read(session, BACK); write(session, BACK, null); return v; },
};

/** Is the picture dead? Looks at three lines of what was just drawn: a live one always has some grain in it, even at night. Call it in the same breath as the drawing. */
export function isBlack(gl) {
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * 4), old = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); let lit = false; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  for (const y of [.25, .5, .75]) { gl.readPixels(0, Math.floor(h * y), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < px.length && !lit; i++) if (i % 4 < 3 && px[i] > 0) lit = true; if (lit) break; }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old); return !lit;
}

/** One picture at a time: no new one is asked for until the last is finished, so a slow computer still answers the keyboard. */
export class Pace {
  constructor(gl) { this.gl = gl; this.sync = null; this.since = 0; }
  /** Seconds the last picture has been waiting, 0 when it is done. */
  waiting(now) { const g = this.gl; if (!g || !this.sync) return 0; const s = g.clientWaitSync(this.sync, 0, 0); if (s === g.TIMEOUT_EXPIRED) return Math.max(.001, (now - this.since) / 1000); g.deleteSync(this.sync); this.sync = null; return 0; }
  mark(now) { const g = this.gl; if (!g) return; if (this.sync) g.deleteSync(this.sync); this.sync = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); this.since = now; }
}

/** The recovery screen. how: 'lost' the graphics crashed, 'black' nothing is being drawn, 'stuck' a picture never finished, 'start' it could not begin. */
export function troubleScreen(how, tier, { safe, same }) {
  const el = document.getElementById('trouble'), $ = (q) => el.querySelector(q), SAFE = tier === 'safe', none = how === 'start' && !drawnBy();
  $('h2').textContent = how === 'start' ? 'The city could not be drawn' : 'The picture stopped';
  $('#why').textContent = none ? 'This browser is not giving the game any 3D graphics (WebGL 2).' : how === 'start' ? 'The graphics failed while the city was loading.' : how === 'black' ? 'Your browser is running the game, but nothing is reaching the screen.' : how === 'stuck' ? 'The graphics stopped answering.' : 'The graphics in your browser crashed. That usually means they were asked for more than this computer can draw.';
  $('#what').textContent = none ? 'Close other tabs and restart the browser. If that does not help, switch on hardware acceleration in its settings, or try an up-to-date Chrome, Edge, Firefox or Safari.' : SAFE ? 'This is already Safe mode, the lightest there is. Close other tabs or restart the browser, then try again. Your story is saved.' : how === 'start' ? 'Safe mode draws a simpler city that needs far less.' : 'The game is paused and your place is kept. Safe mode draws a simpler city that needs far less, and starts again from here.';
  const go = $('#goSafe'), again = $('#goSame'); go.hidden = SAFE || none; go.onclick = safe; again.onclick = same; again.textContent = SAFE || none ? 'Try again' : 'Try again with the same graphics'; again.classList.toggle('main', SAFE || none); el.hidden = false; (go.hidden ? again : go).focus({ preventScroll: true });
}
