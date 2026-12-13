// Run from the repo root: python3 -m http.server 8777, then node rally/tests/controls-test.js (needs Playwright + Chromium).
// Browser checks for the new Skyforge Rally controls (real touch events through CDP, a fake gamepad, keys).
const { chromium, devices } = require('playwright');
const URL = 'http://localhost:8777/rally/';
let pass = 0, fail = 0; const errs = [];
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('FAIL', msg); } };
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
async function open(b, ctxOpts, init) {
  const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => localStorage.setItem('rally.gfx', '"low"'));
  if (init) await p.addInitScript(init);
  await p.goto(URL); await p.waitForFunction(() => window.__rally && !document.getElementById('loading'), null, { timeout: 60000 });
  return { ctx, p };
}
const raceNow = p => p.evaluate(() => { const R = window.__rally; R.start({ driver: 1, diff: 1, laps: 3 }); R.sim(3.2); return R.G.mode; });
(async () => {
  const b = await chromium.launch({ args: ARGS });

  // 1) menu: Steering help row, default On, saved, fits every screen
  for (const [name, vp, touch] of [['desktop 1440x900', { width: 1440, height: 900 }], ['laptop 1280x720', { width: 1280, height: 720 }], ['laptop 1366x768', { width: 1366, height: 768 }], ['laptop 1280x800', { width: 1280, height: 800 }], ['laptop 1536x864', { width: 1536, height: 864 }], ['tablet 1024x768', { width: 1024, height: 768 }],
    ['iPad Mini', null, 'iPad Mini'], ['iPad Mini landscape', null, 'iPad Mini landscape'], ['iPhone 13', null, 'iPhone 13'], ['iPhone 13 landscape', null, 'iPhone 13 landscape'], ['iPhone SE', null, 'iPhone SE'], ['small 320x568', { width: 320, height: 568 }]]) {
    const { ctx, p } = await open(b, touch ? devices[touch] : { viewport: vp });
    const m = await p.evaluate(() => {
      const panel = document.querySelector('#menu .panel').getBoundingClientRect(), on = document.querySelector('#helpSel [data-h="1"]');
      const se = document.scrollingElement, menu = document.getElementById('menu');
      return { fits: panel.bottom <= innerHeight + 1 && panel.top >= -1 && menu.scrollHeight <= menu.clientHeight + 1, sideways: se.scrollWidth > innerWidth + 1, on: on.getAttribute('aria-pressed'), w: innerWidth, h: innerHeight, over: Math.round(menu.scrollHeight - menu.clientHeight) };
    });
    ok(m.fits, `${name}: menu fits the screen (over by ${m.over}px)`); ok(!m.sideways, `${name}: no sideways scroll`); ok(m.on === 'true', `${name}: Steering help On by default`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open(b, { viewport: { width: 1280, height: 720 } });
    await p.click('#helpSel [data-h="0"]');
    ok(await p.evaluate(() => window.__rally.G.help === false && localStorage.getItem('rally.help') === 'false'), 'Off click turns help off and saves it');
    await p.reload(); await p.waitForFunction(() => window.__rally && !document.getElementById('loading'));
    ok(await p.evaluate(() => window.__rally.G.help === false && document.querySelector('#helpSel [data-h="0"]').getAttribute('aria-pressed') === 'true'), 'help Off is remembered after reload');
    await p.click('#helpSel [data-h="1"]'); ok(await p.evaluate(() => window.__rally.G.help === true), 'On click turns it back on');
    // keys: steering reacts on the same step the key goes down
    await raceNow(p);
    await p.keyboard.down('ArrowLeft'); await p.evaluate(() => window.__rally.sim(1 / 60));
    const s1 = await p.evaluate(() => window.__rally.G.player.ctl.steer);
    ok(s1 < -0.4, `keyboard left steers at once (steer ${s1.toFixed(2)})`);
    await p.evaluate(() => window.__rally.sim(0.3)); const s2 = await p.evaluate(() => window.__rally.G.player.ctl.steer);
    ok(s2 <= -0.99, `holding left reaches full lock (steer ${s2.toFixed(2)})`);
    await p.keyboard.up('ArrowLeft'); await p.evaluate(() => window.__rally.sim(1 / 60));
    ok(await p.evaluate(() => window.__rally.G.player.ctl.steer === 0), 'letting go of the key straightens at once');
    // automatic back on track: turn the kart round and keep the gas on
    const reset = await p.evaluate(() => { const R = window.__rally, G = R.G, k = G.player, K = R.input.keys; k.yaw = k.moveYaw = k.yaw + Math.PI; K.ArrowUp = true; const before = G.autoResets; R.sim(5); K.ArrowUp = false; return { n: G.autoResets - before, msg: document.getElementById('msg').textContent }; });
    ok(reset.n >= 1, `facing the wrong way with gas puts you back on track (${reset.n})`); ok(/Back on track/.test(reset.msg), 'shows "Back on track"');
    await ctx.close();
  }
  {
    // help off: no automatic reset
    const { ctx, p } = await open(b, { viewport: { width: 1280, height: 720 } }, () => localStorage.setItem('rally.help', 'false'));
    await raceNow(p);
    const n = await p.evaluate(() => { const R = window.__rally, G = R.G, k = G.player, K = R.input.keys; k.yaw = k.moveYaw = k.yaw + Math.PI; K.ArrowUp = true; R.sim(5); K.ArrowUp = false; return G.autoResets; });
    ok(n === 0, `help Off: no automatic back on track (${n})`);
    await ctx.close();
  }

  // 2) touch: one pad, slide the thumb across, two fingers at once, back-on-track button
  for (const dev of ['iPhone 13 landscape', 'iPhone 13', 'iPhone SE', 'iPhone SE landscape', 'Pixel 7', 'Pixel 7 landscape', 'iPad Mini', 'iPad Mini landscape']) {
    const { ctx, p } = await open(b, devices[dev]);
    await raceNow(p);
    ok(await p.isVisible('#tSteer'), `${dev}: steering pad visible`); ok(await p.isVisible('#bBack'), `${dev}: back-on-track button visible`);
    const r = await p.evaluate(() => { const e = document.getElementById('tSteer').getBoundingClientRect(), d = document.getElementById('tDrift').getBoundingClientRect(); return { l: e.left, r: e.right, t: e.top, b: e.bottom, cy: (e.top + e.bottom) / 2, cx: (e.left + e.right) / 2, dx: (d.left + d.right) / 2, dy: (d.top + d.bottom) / 2, vw: innerWidth, vh: innerHeight }; });
    ok(r.l >= 0 && r.b <= r.vh && r.t >= 0, `${dev}: pad fully on screen`);
    const clash = await p.evaluate(() => {
      const ids = ['bPause', 'bCam', 'bMute', 'bBack', 'tDrift', 'tItem', 'tBrake', 'tSteer', 'map', 'speed', 'pos', 'timer', 'item'], box = {};
      for (const id of ids) { const e = document.getElementById(id); if (e && e.offsetParent !== null) box[id] = e.getBoundingClientRect(); }
      const bad = [];
      for (const a of Object.keys(box)) for (const b of Object.keys(box)) if (a < b) { const A = box[a], B = box[b]; if (A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1) bad.push(a + '/' + b); }
      const off = Object.keys(box).filter(id => { const r = box[id]; return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; });
      return { bad, off };
    });
    ok(clash.bad.length === 0, `${dev}: no buttons or HUD boxes overlap (${clash.bad.join(', ')})`);
    ok(clash.off.length === 0, `${dev}: everything on screen (${clash.off.join(', ')})`);
    const cdp = await ctx.newCDPSession(p);
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const steer = () => p.evaluate(() => window.__rally.input.touch.steer);
    const until = async (fn, arg) => { try { await p.waitForFunction(fn, arg, { timeout: 4000, polling: 50 }); } catch (_) {} };
    await T('touchStart', [{ x: r.l + 26, y: r.cy, id: 1 }]); await until(() => window.__rally.input.touch.steer < -0.5);
    const a = await steer(); ok(a <= -0.99, `${dev}: thumb on the left arrow = full left (${a.toFixed(2)})`);
    await T('touchMove', [{ x: r.cx - 2, y: r.cy, id: 1 }]); await until(() => Math.abs(window.__rally.input.touch.steer) < 0.5);
    const c0 = await steer(); ok(Math.abs(c0) < 0.01, `${dev}: thumb in the middle = straight (${c0.toFixed(2)})`);
    await T('touchMove', [{ x: r.cx + 30, y: r.cy, id: 1 }]); await until(() => window.__rally.input.touch.steer > 0.05);
    const half = await steer(); ok(half > 0.2 && half < 0.8, `${dev}: a little right = a gentle turn (${half.toFixed(2)})`);
    await T('touchMove', [{ x: r.r - 26, y: r.cy, id: 1 }]); await until(() => window.__rally.input.touch.steer > 0.9);
    const right = await steer(); ok(right >= 0.99, `${dev}: sliding on to the right arrow without lifting = full right (${right.toFixed(2)})`);
    // second finger on DRIFT while the first keeps steering
    await T('touchStart', [{ x: r.r - 26, y: r.cy, id: 1 }, { x: r.dx, y: r.dy, id: 2 }]); await until(() => window.__rally.input.touch.drift);
    const both = await p.evaluate(() => [window.__rally.input.touch.steer, window.__rally.input.touch.drift]);
    ok(both[0] >= 0.99 && both[1] === true, `${dev}: steer and DRIFT held together (${both})`);
    await T('touchEnd', []); await until(() => window.__rally.input.touch.steer === 0 && !window.__rally.input.touch.drift);
    const off = await p.evaluate(() => [window.__rally.input.touch.steer, window.__rally.input.touch.drift]);
    ok(off[0] === 0 && off[1] === false, `${dev}: lifting both fingers lets go of both (${off})`);
    // the kart really turns with the pad (game running in real time)
    const turned = await p.evaluate(async () => { const R = window.__rally, k = R.G.player, y0 = k.yaw; R.input.touch.steer = -1; R.sim(0.6); R.input.touch.steer = 0; let d = k.yaw - y0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; });
    ok(turned > 0.3, `${dev}: full left on the pad turns the kart left (${turned.toFixed(2)} rad)`);
    // back on track button
    const bb = await p.evaluate(() => { const e = document.getElementById('bBack').getBoundingClientRect(); return [(e.left + e.right) / 2, (e.top + e.bottom) / 2]; });
    await p.evaluate(() => { const k = window.__rally.G.player; k.pos.x += 14; k.speed = 30; });
    await T('touchStart', [{ x: bb[0], y: bb[1], id: 3 }]); await T('touchEnd', []); await until(() => window.__rally.G.player.immune > 0);
    const back = await p.evaluate(() => { const k = window.__rally.G.player; return { lat: Math.abs(k.ti.lat || 0), speed: k.speed, immune: k.immune }; });
    ok(back.immune > 0 && back.speed < 10, `${dev}: ↺ puts you back on the track (speed ${back.speed.toFixed(1)})`);
    await ctx.close();
  }

  // 3) gamepad (fake standard pad)
  {
    const fake = () => {
      const btn = () => ({ pressed: false, value: 0, touched: false });
      window.__fakePad = { id: 'test pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn), timestamp: 0 };
      navigator.getGamepads = () => [window.__fakePad];
      window.__padSet = (i, v) => { window.__fakePad.buttons[i] = { pressed: v > 0.5, value: v, touched: v > 0 }; };
    };
    const { ctx, p } = await open(b, { viewport: { width: 1280, height: 720 } }, fake);
    await p.evaluate(() => { window.__padSet(0, 1); window.__rally.readPad(); window.__padSet(0, 0); window.__rally.readPad(); });
    ok(await p.evaluate(() => !window.__rally.G.demo), 'gamepad A on the menu starts a race');
    await p.evaluate(() => window.__rally.sim(3.2));
    const read = x => p.evaluate(x => { window.__fakePad.axes[0] = x; const R = window.__rally; R.readPad(); R.sim(1 / 60, () => { R.readPad(); }); return R.G.player.ctl.steer; }, x);
    const d0 = await read(0.1); ok(d0 === 0, `stick inside the deadzone = straight (${d0})`);
    const d1 = await read(0.6); ok(d1 > 0.25 && d1 < 0.6, `stick 60% = a partial turn (${d1.toFixed(2)})`);
    const d2 = await read(-1); ok(d2 <= -0.99, `stick full left = full left (${d2.toFixed(2)})`);
    await read(0);
    await p.evaluate(() => { window.__padSet(7, 1); const R = window.__rally; R.sim(2, () => { R.readPad(); }); });
    const sp = await p.evaluate(() => window.__rally.G.player.speed); ok(sp > 15, `right trigger = gas (speed ${sp.toFixed(1)})`);
    await p.evaluate(() => window.__padSet(7, 0));
    const startBtn = () => p.evaluate(() => { const R = window.__rally; window.__padSet(9, 1); R.readPad(); window.__padSet(9, 0); R.readPad(); });
    await startBtn();
    ok(await p.evaluate(() => window.__rally.G.paused && !document.getElementById('pause').classList.contains('hide')), 'Start pauses');
    await startBtn();
    ok(await p.evaluate(() => !window.__rally.G.paused), 'Start again resumes');
    await ctx.close();
  }

  ok(errs.length === 0, 'no JS errors: ' + errs.slice(0, 3).join(' | '));
  console.log(`controls test: ${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
