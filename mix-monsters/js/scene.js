/* =====================================================================
   MIX MONSTERS - scene.js
   Animated, living backgrounds behind every screen (one fixed canvas,
   #sceneBg, behind #app). Art direction: design/ART-DIRECTION.md, section 6.
   Must respect MM.state.settings.fancy and .reducedMotion, pause when the
   tab is hidden or a mini-game runs, and never block clicks.

   API used by the rest of the game (all safe to call at any time, on any
   screen, and before init):
     MM.Scene.init()                 once at start (main.js)
     MM.Scene.setScreen(name, prev)  every screen change (ui.js)
     MM.Scene.refresh()              after Fancy graphics / Reduced motion change
     MM.Scene.light(hex, i, ms)      ease the Lab key light (cauldron) to a color
                                     and intensity 0..1 over ms. hex null = the
                                     cauldron's --liquid color (default i = .38)
     MM.Scene.stats()                test hook: { screen, running, particles, avgMs }
     MM.Scene.kit                    shared sprite + particle helpers (habitat.js)

   Performance rules: backing store 0.5 x min(dpr, 2); everything that does
   not move is pre-rendered on setScreen/resize; each frame only uses
   drawImage, alpha and position math, at 30 fps; 80 particles at most;
   particles halve by themselves if a frame costs over 6 ms for 3 s.
   ===================================================================== */
window.MM = window.MM || {};
MM.Scene = (function () {
  var TAU = Math.PI * 2, FRAME_MS = 1000 / 30, CAP = 80;
  var LOOPS = { title: 1, lab: 1, book: 1, habitat: 1, games: 1, shop: 1, missions: 1, trophies: 1 };
  var cv = null, ctx = null, app = null, inited = false;
  var W = 1, H = 1, K = 0.5;                 // CSS size and backing scale
  var screen = null, sc = null, built = {};
  var rafId = 0, lastDraw = 0, partScale = 1, slowAt = 0;
  var costs = [], avgMs = 0, winSum = 0, winN = 0, winStart = 0;
  var resizeTimer = 0, settleTimer = 0, staticTimer = 0;
  var key = { x: -1, y: -1, from: null, to: null, fromSpr: null, toSpr: null, i0: 0.38, i1: 0.38, t: 0, dur: 0, idle: true };
  var keyR = 100, keyI = 0.38;

  /* ---------- small helpers ---------- */
  function st() { return (MM.state && MM.state.settings) || {}; }
  function bodyHas(c) { return !!(document.body && document.body.classList.contains(c)); }
  function fancy() { return st().fancy !== false && !bodyHas('no-fancy'); }
  function calm() { return !!st().reducedMotion || bodyHas('reduce-motion'); }
  function inGame() { return !!(app && app.classList.contains('in-game')); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rgb(h) {
    h = String(h == null ? '' : h).trim();
    var m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(h);
    if (m) return [+m[1], +m[2], +m[3]];
    if (h.charAt(0) === '#') h = h.slice(1);
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}/i.test(h)) return null;
    var n = parseInt(h.slice(0, 6), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function hex(c) { return '#' + c.map(function (v) { v = clamp(Math.round(v), 0, 255); return (v < 16 ? '0' : '') + v.toString(16); }).join('').toUpperCase(); }
  function mix(a, b, t) { var A = rgb(a) || [0, 0, 0], B2 = rgb(b) || [0, 0, 0]; return hex([A[0] + (B2[0] - A[0]) * t, A[1] + (B2[1] - A[1]) * t, A[2] + (B2[2] - A[2]) * t]); }
  function rgba(h, a) { var c = rgb(h) || [255, 255, 255]; return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- sprites (pre-rendered once per color, shared with habitat.js) ---------- */
  var spr = {}, sprN = 0;
  function sprite(id, w, h, paint) {
    var c = spr[id]; if (c) return c;
    if (++sprN > 160) { spr = {}; sprN = 1; }
    c = mk(w, h); paint(c.getContext('2d'), w, h); spr[id] = c; return c;
  }
  function radial(id, h, size, stops) {
    return sprite(id + h, size, size, function (g) {
      var r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      for (var i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], rgba(h, stops[i + 1]));
      g.fillStyle = gr; g.fillRect(0, 0, size, size);
    });
  }
  function dot(h) { return radial('d', h, 32, [0, 1, 0.3, 0.7, 0.65, 0.2, 1, 0]); }
  function bokeh(h) { return radial('k', h, 64, [0, 0.6, 0.55, 0.5, 0.8, 0.28, 1, 0]); }
  function glow(h) { return radial('g', h, 128, [0, 1, 0.18, 0.72, 0.45, 0.3, 0.72, 0.08, 1, 0]); }
  function shadow() { return radial('s', '#0A041E', 64, [0, 0.35, 0.5, 0.26, 1, 0]); }
  function star(h) {
    return sprite('t' + h, 32, 32, function (g) {
      var gr = g.createRadialGradient(16, 16, 0, 16, 16, 9); gr.addColorStop(0, rgba(h, 0.8)); gr.addColorStop(1, rgba(h, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      g.translate(16, 16); g.fillStyle = rgba(h, 1); g.beginPath();
      g.moveTo(0, -15); g.quadraticCurveTo(1.6, -1.6, 15, 0); g.quadraticCurveTo(1.6, 1.6, 0, 15);
      g.quadraticCurveTo(-1.6, 1.6, -15, 0); g.quadraticCurveTo(-1.6, -1.6, 0, -15); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, 1.8, 0, TAU); g.fill();
    });
  }
  function ring(h) {
    return sprite('r' + h, 32, 32, function (g) {
      g.fillStyle = rgba(h, 0.14); g.strokeStyle = rgba(h, 0.85); g.lineWidth = 2;
      g.beginPath(); g.arc(16, 16, 13, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(11, 11, 3, 0, TAU); g.fill();
    });
  }
  // A soft light beam: narrow at the top (fraction `top` of the width), fading out along its length.
  function beam(h, top) {
    return sprite('b' + h + top, 64, 256, function (g, w, hh) {
      g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(h, 1 / 8);
      for (var i = 0; i < 8; i++) {
        var f = 1 - i / 9, tw = w * top * f / 2, bw = w * f / 2;
        g.beginPath(); g.moveTo(w / 2 - tw, 0); g.lineTo(w / 2 + tw, 0); g.lineTo(w / 2 + bw, hh); g.lineTo(w / 2 - bw, hh); g.closePath(); g.fill();
      }
      g.globalCompositeOperation = 'destination-in';
      var gr = g.createLinearGradient(0, 0, 0, hh);
      gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(0.12, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    });
  }
  function hline(h) {
    return sprite('l' + h, 64, 4, function (g) {
      var gr = g.createLinearGradient(0, 0, 0, 4); gr.addColorStop(0, rgba(h, 0)); gr.addColorStop(0.5, rgba(h, 1)); gr.addColorStop(1, rgba(h, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 4);
    });
  }
  var SPR = { dot: dot, bokeh: bokeh, star: star, ring: ring };

  /* ---------- particles, lights and beams (frame-safe: drawImage + alpha only) ---------- */
  // spec: { n, kind: 'rise'|'drift'|'twinkle', spr, colors, r:[min,max], a:[min,max], v:[min,max] px/s,
  //         area:[x0,y0,x1,y1] fractions, wob px, tw 0..1, per:[min,max] s, boost }
  function makeParts(spec, w, h, mult) {
    var out = [], A = spec.area || [0, 0, 1, 1], n = Math.round(spec.n * (mult == null ? 1 : mult));
    for (var i = 0; i < n; i++) {
      var ang = rnd(0, TAU), sp = spec.v ? rnd(spec.v[0], spec.v[1]) : 0;
      var p = {
        x0: A[0] * w, y0: A[1] * h, x1: A[2] * w, y1: A[3] * h,
        r: rnd(spec.r[0], spec.r[1]), a: rnd(spec.a[0], spec.a[1]),
        spr: (SPR[spec.spr] || dot)(pick(spec.colors)), wob: spec.wob || 0, tw: spec.tw || 0,
        per: spec.per ? rnd(spec.per[0], spec.per[1]) : 3, ph: rnd(0, TAU), boost: !!spec.boost, vx: 0, vy: 0
      };
      p.x = rnd(p.x0, p.x1); p.y = rnd(p.y0, p.y1);
      if (spec.kind === 'drift') { p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; }
      else if (spec.kind !== 'twinkle') { p.vx = rnd(-1.5, 1.5); p.vy = -sp; }
      out.push(p);
    }
    return out;
  }
  function drawParts(g, list, t, dt, still, boost) {
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!still && dt) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < p.y0 - p.r) { p.y = p.y1 + p.r; p.x = rnd(p.x0, p.x1); } else if (p.y > p.y1 + p.r) p.y = p.y0 - p.r;
        if (p.x < p.x0 - p.r) p.x = p.x1 + p.r; else if (p.x > p.x1 + p.r) p.x = p.x0 - p.r;
      }
      var a = p.a;
      if (p.tw) a *= 1 - p.tw * (0.5 + 0.5 * Math.sin(t * TAU / p.per + p.ph));
      if (boost && p.boost) a += boost(p.x, p.y);
      if (a <= 0.004) continue;
      var x = p.wob && !still ? p.x + Math.sin(t * 0.7 + p.ph) * p.wob : p.x;
      g.globalAlpha = a > 1 ? 1 : a;
      g.drawImage(p.spr, x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
  }
  function L(x, y, r, h, a, amp, per, o) {
    var l = { x: x, y: y, r: r, a: a, amp: amp || 0, per: per || 6, ph: rnd(0, TAU), sx: 1, sy: 1, spr: glow(h) };
    if (o) for (var k in o) l[k] = o[k];
    return l;
  }
  function drawLights(g, list, t, still) {
    for (var i = 0; i < list.length; i++) {
      var l = list[i], a = l.a + (still ? 0 : l.amp * Math.sin(t * TAU / l.per + l.ph));
      if (a <= 0.004) continue;
      var w = l.r * 2 * l.sx, hh = l.r * 2 * l.sy;
      g.globalAlpha = a > 1 ? 1 : a;
      g.drawImage(l.spr, l.x - w / 2, l.y - hh / 2, w, hh);
    }
  }
  // ang in radians from straight down (positive = leaning left).
  function B(x, y, ang, len, w, h, a, top, o) {
    var b = { x: x, y: y, ang: ang, len: len, w: w, a: a, amp: 0.03, per: rnd(6, 8), sway: 0, swayPer: 8, ph: rnd(0, TAU), spr: beam(h, top) };
    if (o) for (var k in o) b[k] = o[k];
    return b;
  }
  function drawBeams(g, list, t, k, still) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i], an = b.ang + (still ? 0 : b.sway * Math.sin(t * TAU / b.swayPer + b.ph));
      var a = b.a + (still ? 0 : b.amp * Math.sin(t * TAU / b.per + b.ph * 1.3));
      if (a <= 0.004) continue;
      var c = Math.cos(an), s = Math.sin(an);
      g.setTransform(k * c, k * s, -k * s, k * c, k * b.x, k * b.y);
      g.globalAlpha = a > 1 ? 1 : a;
      g.drawImage(b.spr, -b.w / 2, 0, b.w, b.len);
    }
    g.setTransform(k, 0, 0, k, 0, 0);
  }

  /* ---------- the Lab key light ---------- */
  function liquid() {
    var e = document.getElementById('cauldron'), v = '';
    try { if (e) v = getComputedStyle(e).getPropertyValue('--liquid'); } catch (x) { v = ''; }
    var c = rgb(v);
    return c ? hex(c) : '#6AD94A';
  }
  function keyProgress() { if (!(key.dur > 0)) return 1; var p = clamp((performance.now() - key.t) / key.dur, 0, 1); return p * p * (3 - 2 * p); }
  function setIdleKey() {
    var c = liquid();
    key.from = key.to = c; key.fromSpr = key.toSpr = glow(c);
    key.i0 = key.i1 = 0.38; key.dur = 0; key.idle = true;
  }
  function light(h, intensity, ms) {
    try {
      var e = keyProgress();
      var cur = key.to ? (key.from && e < 1 ? mix(key.from, key.to, e) : key.to) : liquid();
      var curI = key.i0 + (key.i1 - key.i0) * e;
      var target = h && rgb(h) ? hex(rgb(h)) : liquid();
      key.idle = !h;
      key.from = cur; key.fromSpr = glow(cur);
      key.to = target; key.toSpr = glow(target);
      key.i0 = curI;
      key.i1 = clamp(intensity == null || isNaN(+intensity) ? 0.38 : +intensity, 0, 1);
      key.t = performance.now(); key.dur = Math.max(0, +ms || 0);
      if (!key.dur) { key.from = key.to; key.fromSpr = key.toSpr; key.i0 = key.i1; }
      // Static background (Fancy off / reduced motion): show the end state, no animation.
      if (inited && screen === 'lab' && !rafId) { clearTimeout(staticTimer); staticTimer = setTimeout(drawStatic, key.dur + 20); }
    } catch (x) { /* never break the game */ }
  }
  function drawKey(t, still) {
    if (!key.toSpr) setIdleKey();
    var e = keyProgress();
    if (e >= 1 && key.fromSpr !== key.toSpr) { key.from = key.to; key.fromSpr = key.toSpr; key.i0 = key.i1; }
    keyI = key.i0 + (key.i1 - key.i0) * e;
    var a = keyI + (still ? 0 : 0.05 * Math.sin(t * TAU / 3));
    keyR = 0.45 * Math.min(W, H) * (0.86 + 0.36 * keyI);
    if (a <= 0.004) return;
    var d = keyR * 2, blend = e < 1 && key.fromSpr !== key.toSpr;
    if (blend) { ctx.globalAlpha = clamp(a * (1 - e), 0, 1); ctx.drawImage(key.fromSpr, key.x - keyR, key.y - keyR, d, d); }
    ctx.globalAlpha = clamp(blend ? a * e : a, 0, 1);
    ctx.drawImage(key.toSpr, key.x - keyR, key.y - keyR, d, d);
    if (keyI > 0.55) { // a hot core for mixes and reveals
      var r2 = keyR * 0.45;
      ctx.globalAlpha = clamp((keyI - 0.55) * 1.4, 0, 1);
      ctx.drawImage(key.toSpr, key.x - r2, key.y - r2, r2 * 2, r2 * 2);
    }
  }
  function moteBoost(x, y) {
    var dx = x - key.x, dy = y - key.y, d2 = dx * dx + dy * dy;
    if (d2 >= keyR * keyR) return 0;
    return 0.45 * (1 - Math.sqrt(d2) / keyR) * clamp(keyI / 0.38, 0, 1.6);
  }
  function cauldronPos() {
    var e = document.getElementById('cauldron');
    if (e) {
      var r = e.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { key.x = r.left + r.width / 2; key.y = r.top + r.height / 2; return { x: key.x, y: key.y }; }
    }
    if (key.x < 0) { key.x = W / 2; key.y = H * 0.55; }
    return { x: key.x, y: key.y };
  }

  /* ---------- scene builders (all pre-rendering happens here) ---------- */
  function pm() { return (fancy() ? 1 : 1 / 3) * partScale; }
  function sz() { return clamp(Math.min(W, H) / 800, 0.55, 1); }
  function baseCanvas() { var c = mk(W * K, H * K), g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); return { c: c, g: g }; }
  function vgrad(g, stops) {
    var gr = g.createLinearGradient(0, 0, 0, H);
    for (var i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], stops[i + 1]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function layerDraw(l, t, still) {
    var off = ((still ? l.ph : l.ph + t * l.speed) % W + W) % W;
    ctx.globalAlpha = 1;
    ctx.drawImage(l.c, -off, l.y, W, l.h);
    ctx.drawImage(l.c, W - off - 0.5, l.y, W, l.h);
  }
  // Tileable rolling hills (integer waves, so the left and right edges match) with warm window dots.
  function hills(color, baseY, amp, waves, nWin, speed) {
    var top = baseY - amp * 2.6, h = H - top, c = mk(W * K, h * K), g = c.getContext('2d');
    var p1 = rnd(0, TAU), p2 = rnd(0, TAU), x;
    g.setTransform(K, 0, 0, K, 0, 0);
    function ridge(xx) { return baseY - top + amp * Math.sin(TAU * waves[0] * xx / W + p1) + amp * 0.6 * Math.sin(TAU * waves[1] * xx / W + p2); }
    g.fillStyle = color; g.beginPath(); g.moveTo(0, h + 1);
    for (x = 0; x <= W; x += 6) g.lineTo(x, ridge(x));
    g.lineTo(W, ridge(W)); g.lineTo(W, h + 1); g.closePath(); g.fill();
    for (var i = 0; i < nWin; i++) {
      var wx = W * (i + 0.2 + Math.random() * 0.6) / nWin, wy = ridge(wx) + rnd(12, Math.max(16, h * 0.4));
      if (wx < 16 || wx > W - 16 || wy > h - 8) continue;
      var gr = g.createRadialGradient(wx, wy, 0, wx, wy, 13);
      gr.addColorStop(0, 'rgba(255,217,138,.4)'); gr.addColorStop(1, 'rgba(255,217,138,0)');
      g.fillStyle = gr; g.fillRect(wx - 13, wy - 13, 26, 26);
      g.fillStyle = '#FFD98A'; g.fillRect(wx - 2, wy - 2.5, 4, 5);
    }
    return { c: c, y: top, h: h, speed: speed, ph: rnd(0, W) };
  }
  // On wide screens the nav is a column on the left: keep scenery out from under it.
  function leftInset() {
    var n = document.getElementById('nav');
    if (!n) return 0;
    var r = n.getBoundingClientRect();
    return r.width > 0 && r.height > r.width && r.left < 8 && r.right < W * 0.3 ? r.right : 0;
  }
  function logoPos() {
    var e = document.querySelector('#screen-title h1, #screen-title .title-logo, #screen-title .logo');
    if (e) { var r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return { x: W / 2, y: H * 0.3 };
  }

  function bTitle() {
    var bc = baseCanvas(), m = Math.min(W, H), lg = logoPos(), mult = pm(), s = sz();
    vgrad(bc.g, [0, '#140E38', 0.45, '#2E1C78', 0.78, '#7A2FA8', 1, '#FF8A7A']);
    var back = hills('#2A1660', H * 0.8, H * 0.035, [2, 3], 4, 1.5);
    var front = hills('#1C0F48', H * 0.885, H * 0.03, [1, 4], 5, 3);
    var beams = [-0.42, 0, 0.42].map(function (a) { return B(W / 2, -H * 0.04, a, H * 1.15, Math.max(W, H) * 0.36, '#D9C8FF', 0.1, 0.1); });
    var lights = [L(lg.x, lg.y, m * 0.42, '#B98BFF', 0.45, 0.05, 5), L(W / 2, H * 0.84, Math.max(W, H) * 0.42, '#FFB86B', 0.35, 0.04, 7, { sy: 0.45 })];
    var stars = makeParts({ n: 32, kind: 'twinkle', spr: 'dot', colors: ['#FFFFFF', '#E6DCFF', '#FFE9B0'], r: [1.6, 3.6], a: [0.45, 0.95], tw: 0.8, per: [2, 4], area: [0, 0, 1, 0.6] }, W, H, mult)
      .concat(makeParts({ n: 8, kind: 'twinkle', spr: 'star', colors: ['#FFFFFF', '#FFE9B0'], r: [4, 7], a: [0.5, 0.9], tw: 0.85, per: [2, 4], area: [0, 0, 1, 0.55] }, W, H, mult));
    var bok = makeParts({ n: 18, kind: 'rise', spr: 'bokeh', colors: ['#FF8AD0', '#59F0FF', '#FFD98A'], r: [8 * s, 40 * s], a: [0.1, 0.25], v: [6, 14], wob: 8 }, W, H, mult);
    return { base: bc.c, groups: [stars, bok], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawBeams(ctx, beams, t, K, still);
      drawLights(ctx, lights, t, still);
      drawParts(ctx, stars, t, dt, still);
      ctx.globalCompositeOperation = 'source-over';
      layerDraw(back, t, still); layerDraw(front, t, still);
      ctx.globalCompositeOperation = 'lighter';
      drawParts(ctx, bok, t, dt, still);
    } };
  }

  function elementColors() {
    var out = [], E = MM.ELEMENTS || {}, sh = MM.Render && MM.Render.shade;
    Object.keys(E).forEach(function (k) {
      var c = E[k].color;
      try { if (sh) c = sh(c, 25) || c; } catch (x) { /* keep base color */ }
      if (rgb(c)) out.push(hex(rgb(c)));
    });
    return out.length ? shuffle(out) : ['#6FE38A', '#4AB8FF', '#FFB82E', '#FF4FB0'];
  }
  function jar(g, x, y, w, h, col) {
    var neck = w * 0.45, nh = h * 0.18, bh = h - nh;
    g.fillStyle = '#22185A';
    rr(g, x, y - bh, w, bh, Math.min(6, w * 0.3)); g.fill();
    g.fillRect(x + (w - neck) / 2, y - h, neck, nh + 1);
    g.fillStyle = '#2E2370'; g.fillRect(x + (w - neck) / 2 - 1.5, y - h - 3, neck + 3, 4);
    g.fillStyle = rgba(col, 0.5); rr(g, x + 3, y - bh * 0.62, w - 6, bh * 0.62 - 3, Math.min(4, w * 0.2)); g.fill();
    g.fillStyle = rgba(col, 0.85); g.fillRect(x + 4, y - bh * 0.62, w - 8, 1.5);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 3, y - bh + 3, 2, bh * 0.5);
  }
  function shelf(g, x0, x1, y, cols, lights, ci) {
    var x = x0 + 12, k = ci;
    g.fillStyle = '#22185A'; g.fillRect(x0, y, x1 - x0, 7);
    [x0 + 22, x1 - 22].forEach(function (bx) { g.beginPath(); g.moveTo(bx - 8, y + 7); g.lineTo(bx + 8, y + 7); g.lineTo(bx, y + 22); g.closePath(); g.fill(); });
    g.fillStyle = 'rgba(207,227,255,.06)'; g.fillRect(x0, y, x1 - x0, 1);
    while (x < x1 - 28) {
      var jw = rnd(14, 26), jh = rnd(20, 42);
      if (Math.random() < 0.22) { g.fillStyle = '#22185A'; g.fillRect(x, y - jh * 0.8, jw * 0.5, jh * 0.8); x += jw * 0.5 + 4; continue; }
      var col = cols[k++ % cols.length];
      jar(g, x, y, jw, jh, col);
      lights.push(L(x + jw / 2, y - jh * 0.3, jw * 1.6, col, 0.16, 0.09, rnd(2, 4)));
      x += jw + rnd(5, 12);
    }
  }
  function drawWindow(g, x, y, r) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    var sky = g.createLinearGradient(0, y - r, 0, y + r); sky.addColorStop(0, '#2A3784'); sky.addColorStop(1, '#4A3FA0');
    g.fillStyle = sky; g.fillRect(x - r, y - r, r * 2, r * 2);
    var mx = x + r * 0.28, my = y - r * 0.22, mg = g.createRadialGradient(mx, my, 0, mx, my, r * 1.2);
    mg.addColorStop(0, 'rgba(207,227,255,.75)'); mg.addColorStop(0.3, 'rgba(207,227,255,.25)'); mg.addColorStop(1, 'rgba(207,227,255,0)');
    g.fillStyle = mg; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.fillStyle = '#F2F7FF'; g.beginPath(); g.arc(mx, my, r * 0.24, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (var i = 0; i < 6; i++) g.fillRect(x - r * 0.8 + Math.random() * r * 1.2, y - r * 0.1 + Math.random() * r * 0.8, 1.5, 1.5);
    g.restore();
    g.strokeStyle = '#22185A'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
    g.fillStyle = '#22185A'; g.fillRect(x - r * 1.25, y + r * 0.98, r * 2.5, Math.max(4, r * 0.16));
  }
  function bLab() {
    var bc = baseCanvas(), g = bc.g, m = Math.min(W, H), c = cauldronPos(), mult = pm();
    var R = Math.max(Math.hypot(c.x, c.y), Math.hypot(W - c.x, c.y), Math.hypot(c.x, H - c.y), Math.hypot(W - c.x, H - c.y));
    var gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, R);
    gr.addColorStop(0, '#2B1E66'); gr.addColorStop(0.55, '#1A1240'); gr.addColorStop(1, '#0E0A24');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var fy = Math.min(H - 24, c.y + m * 0.16), fg = g.createLinearGradient(0, fy, 0, H);
    fg.addColorStop(0, 'rgba(14,10,36,0)'); fg.addColorStop(1, 'rgba(14,10,36,.45)');
    g.fillStyle = fg; g.fillRect(0, fy, W, H - fy);
    g.fillStyle = 'rgba(169,139,255,.06)'; g.fillRect(0, fy, W, 1);
    var li = leftInset(), wr = clamp(m * 0.075, 24, 64), wx = Math.max(li + wr + 22, W * 0.1), wy = 64 + wr + H * 0.03;
    drawWindow(g, wx, wy, wr);
    var lights = [], cols = elementColors(), lx = clamp(W * 0.22, 110, 300);
    shelf(g, li, li + lx, wy + wr + Math.max(70, H * 0.14), cols, lights, 0);
    shelf(g, li, li + lx * 0.85, wy + wr + Math.max(150, H * 0.34), cols, lights, 3);
    shelf(g, W - lx, W, H * 0.24 + 30, cols, lights, 6);
    shelf(g, W - lx * 0.9, W, H * 0.46 + 30, cols, lights, 9);
    lights.push(L(wx, wy, wr * 2.8, '#CFE3FF', 0.16, 0.03, 7));
    var beams = [B(wx, wy, -0.44, H * 1.05, wr * 5, '#CFE3FF', 0.08, 0.4), B(wx + wr * 0.3, wy + wr * 0.2, -0.52, H * 0.95, wr * 3.6, '#CFE3FF', 0.07, 0.4)];
    var motes = makeParts({ n: 40, kind: 'rise', spr: 'dot', colors: ['#FFF3D6', '#E6DCFF', '#CFE3FF'], r: [1.8, 4], a: [0.1, 0.26], v: [3, 8], wob: 6, area: [0, 0, 1, 1.02], boost: true }, W, H, mult);
    return { base: bc.c, groups: [motes], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawBeams(ctx, beams, t, K, still);
      drawLights(ctx, lights, t, still);
      drawKey(t, still);
      drawParts(ctx, motes, t, dt, still, moteBoost);
    } };
  }

  function bookcase(g, x, w, right) {
    var rowH = clamp(H * 0.15, 64, 130), y = 56;
    g.fillStyle = 'rgba(18,12,48,.55)'; g.fillRect(x, 0, w, H);
    while (y < H) {
      var by = y + rowH, bx = x + 3;
      while (bx < x + w - 6) {
        var bw = rnd(5, 13), bh = rowH * rnd(0.5, 0.86);
        g.fillStyle = pick(['#1A1244', '#1D1550', '#17103E', '#221A56']); g.fillRect(bx, by - bh, bw, bh);
        g.fillStyle = 'rgba(255,194,122,.08)'; g.fillRect(right ? bx : bx + bw - 1, by - bh, 1, bh);
        bx += bw + rnd(0.5, 2.5);
      }
      g.fillStyle = '#1A1244'; g.fillRect(x, by, w, 6);
      g.fillStyle = 'rgba(255,233,176,.06)'; g.fillRect(x, by, w, 1);
      y = by + 6;
    }
    g.fillStyle = '#1A1244'; g.fillRect(right ? x : x + w - 4, 0, 4, H);
  }
  function bBook() {
    var bc = baseCanvas(), g = bc.g, m = Math.min(W, H), mult = pm(), s = sz();
    vgrad(g, [0, '#120C30', 1, '#1E1550']);
    var cw = clamp(W * 0.1, 34, 130);
    bookcase(g, leftInset(), cw, false); bookcase(g, W - cw, cw, true);
    var lx = clamp(W * 0.84, W * 0.5, W - cw - 36), ly = Math.max(72, H * 0.11);
    g.strokeStyle = '#1A1244'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, ly - 14); g.stroke();
    g.fillStyle = '#241A5C'; g.beginPath(); g.moveTo(lx - 10, ly - 16); g.lineTo(lx + 10, ly - 16); g.lineTo(lx + 24, ly + 4); g.lineTo(lx - 24, ly + 4); g.closePath(); g.fill();
    var bulb = g.createRadialGradient(lx, ly + 6, 0, lx, ly + 6, 16);
    bulb.addColorStop(0, '#FFF1D6'); bulb.addColorStop(0.4, 'rgba(255,194,122,.8)'); bulb.addColorStop(1, 'rgba(255,194,122,0)');
    g.fillStyle = bulb; g.fillRect(lx - 16, ly - 10, 32, 32);
    var lights = [L(lx, ly + 8, m * 0.42, '#FFC27A', 0.22, 0.02, 6), L(lx, ly + 6, 26, '#FFE6B8', 0.5, 0.05, 4)];
    var beams = [B(lx, ly + 4, 0.35, H * 1.0, m * 0.7, '#FFC27A', 0.07, 0.1, { amp: 0.02 })];
    var sp = makeParts({ n: 16, kind: 'drift', spr: 'star', colors: ['#FFE9B0'], r: [3, 7], a: [0.5, 0.9], v: [3, 8], tw: 0.85, per: [2, 4], area: [0, 0.08, 1, 1] }, W, H, mult);
    var bk = makeParts({ n: 8, kind: 'rise', spr: 'bokeh', colors: ['#A98BFF', '#7A4BFF'], r: [10 * s, 30 * s], a: [0.08, 0.18], v: [6, 12], wob: 6 }, W, H, mult);
    return { base: bc.c, groups: [sp, bk], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawBeams(ctx, beams, t, K, still);
      drawLights(ctx, lights, t, still);
      drawParts(ctx, bk, t, dt, still);
      drawParts(ctx, sp, t, dt, still);
    } };
  }

  function bGames() {
    var bc = baseCanvas(), g = bc.g, m = Math.min(W, H), y0 = H * 0.6, vx = W / 2, i, s = sz();
    vgrad(g, [0, '#100A2C', 1, '#24186A']);
    var hg = g.createLinearGradient(0, y0 - H * 0.12, 0, y0 + H * 0.1);
    hg.addColorStop(0, 'rgba(122,75,255,0)'); hg.addColorStop(0.55, 'rgba(122,75,255,.22)'); hg.addColorStop(1, 'rgba(122,75,255,0)');
    g.fillStyle = hg; g.fillRect(0, y0 - H * 0.12, W, H * 0.22);
    g.fillStyle = 'rgba(16,10,44,.3)'; g.fillRect(0, y0, W, H - y0);
    var sb = Math.max(70, Math.max(W, H) * 0.09);
    g.strokeStyle = 'rgba(122,75,255,.22)'; g.lineWidth = 2;
    for (i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(vx + i * sb * 0.2, y0); g.lineTo(vx + i * sb, H); g.stroke(); }
    g.strokeStyle = 'rgba(169,139,255,.4)'; g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0); g.stroke();
    var haze = mix('#100A2C', '#24186A', 0.6), fg = g.createLinearGradient(0, y0, 0, y0 + (H - y0) * 0.4);
    fg.addColorStop(0, rgba(haze, 0.75)); fg.addColorStop(1, rgba(haze, 0));
    g.fillStyle = fg; g.fillRect(0, y0 + 1, W, (H - y0) * 0.4);
    var line = hline('#7A4BFF'), NL = 12, span = H - y0;
    var lights = [L(0, H * 0.5, m * 0.6, '#59F0FF', 0.18, 0.03, 5, { sx: 0.8, sy: 1.5 }), L(W, H * 0.5, m * 0.6, '#FF4FB0', 0.18, 0.03, 6, { sx: 0.8, sy: 1.5 })];
    var bk = makeParts({ n: 20, kind: 'rise', spr: 'bokeh', colors: ['#59F0FF', '#FF4FB0'], r: [6 * s, 24 * s], a: [0.08, 0.2], v: [6, 14], wob: 6 }, W, H, pm());
    return { base: bc.c, groups: [bk], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      var shift = still ? 0.5 : t * 0.2;            // about 12 px/s near the viewer
      for (var k = 0; k < NL; k++) {
        var u = ((k + shift) / NL) % 1, y = y0 + span * u * u;
        ctx.globalAlpha = 0.22 * Math.min(1, u * 2.5);
        ctx.drawImage(line, 0, y - 1.5, W, 3);
      }
      drawLights(ctx, lights, t, still);
      drawParts(ctx, bk, t, dt, still);
    } };
  }

  function bShop() {
    var bc = baseCanvas(), g = bc.g, m = Math.min(W, H), fy = H * 0.86, beams = [], lights = [];
    vgrad(g, [0, '#1A1040', 1, '#2A1660']);
    g.fillStyle = 'rgba(14,10,36,.3)'; g.fillRect(0, fy, W, H - fy);
    g.fillStyle = 'rgba(255,227,168,.07)'; g.fillRect(0, fy, W, 1);
    [0.2, 0.5, 0.8].forEach(function (f, i) {
      var x = W * f, y = Math.max(54, H * 0.07);
      g.fillStyle = '#120A30'; g.fillRect(x - 1, 0, 2, y - 12);
      g.beginPath(); g.moveTo(x - 9, y - 12); g.lineTo(x + 9, y - 12); g.lineTo(x + 15, y + 2); g.lineTo(x - 15, y + 2); g.closePath(); g.fill();
      beams.push(B(x, y, 0, H * 1.02 - y, m * 0.55, '#FFE3A8', 0.1, 0.1, { sway: 3 * Math.PI / 180, swayPer: 8, amp: 0.02, ph: i * 2.1 }));
      lights.push(L(x, y + 2, 22, '#FFE3A8', 0.5, 0.05, 4));
      lights.push(L(x, fy + (H - fy) * 0.4, m * 0.32, '#FFE3A8', 0.07, 0.015, 8, { sy: 0.3 }));
    });
    var gl = makeParts({ n: 24, kind: 'drift', spr: 'star', colors: ['#FFD25A', '#FFE3A8', '#FFF3C8'], r: [3, 7], a: [0.45, 0.9], v: [3, 7], tw: 0.9, per: [2, 4] }, W, H, pm());
    return { base: bc.c, groups: [gl], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawBeams(ctx, beams, t, K, still);
      drawLights(ctx, lights, t, still);
      drawParts(ctx, gl, t, dt, still);
    } };
  }

  function bCalm(name) {
    var bc = baseCanvas(), s = sz();
    vgrad(bc.g, [0, '#140E38', 1, '#1E1550']);
    if (!LOOPS[name]) return { base: bc.c, groups: [], draw: null };   // settings, parents: reading screens, static
    var lights = [L(W / 2, 0, Math.max(W, H) * 0.45, '#A98BFF', 0.15, 0.03, 7, { sx: 1.6, sy: 0.7 })];
    var p = name === 'trophies'
      ? makeParts({ n: 10, kind: 'drift', spr: 'star', colors: ['#FFD25A', '#FFE38A'], r: [3, 7], a: [0.45, 0.85], v: [3, 6], tw: 0.9, per: [2, 4] }, W, H, pm())
      : makeParts({ n: 10, kind: 'rise', spr: 'bokeh', colors: ['#A98BFF', '#7A4BFF', '#C9BEF2'], r: [10 * s, 30 * s], a: [0.08, 0.18], v: [6, 10], wob: 6 }, W, H, pm());
    return { base: bc.c, groups: [p], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawLights(ctx, lights, t, still);
      drawParts(ctx, p, t, dt, still);
    } };
  }

  var HAB_FALLBACK = { sky: ['#4FB8F5', '#FFE6A8'], ground: ['#4CB860', '#2F9A50'], light: '#FFE08A', lightPos: [0.84, 0.16],
    part: { n: 16, kind: 'rise', spr: 'dot', colors: ['#FFF3B0'], r: [2, 4], a: [0.5, 0.9], v: [3, 8], wob: 10 } };
  function habTheme() { return (MM.state && MM.state.habitat && MM.state.habitat.theme) || 'meadow'; }
  function habLook() { var T = MM.Habitat && MM.Habitat.LOOK; return (T && (T[habTheme()] || T.meadow)) || HAB_FALLBACK; }
  function bHab() {
    var bc = baseCanvas(), m = Math.min(W, H), Lk = habLook(), D = '#0E0A24', lp = Lk.lightPos || [0.8, 0.15];
    vgrad(bc.g, [0, mix(Lk.sky[0], D, 0.55), 0.58, mix(Lk.sky[1], D, 0.55), 0.74, mix(Lk.ground[0], D, 0.62), 1, mix(Lk.ground[1], D, 0.66)]);
    var lights = [L(W * lp[0], H * lp[1], m * 0.55, Lk.light, 0.22, 0.04, 6)];
    var spec = {}, k;
    for (k in Lk.part) spec[k] = Lk.part[k];
    spec.n = Math.ceil(Lk.part.n / 2); spec.area = [0, 0, 1, 1];
    var p = makeParts(spec, W, H, pm());
    return { base: bc.c, groups: [p], draw: function (t, dt, still) {
      ctx.globalCompositeOperation = 'lighter';
      drawLights(ctx, lights, t, still);
      drawParts(ctx, p, t, dt, still);
    } };
  }
  function plain() { var bc = baseCanvas(); vgrad(bc.g, [0, '#140E38', 1, '#1E1550']); return { base: bc.c, groups: [], draw: null }; }
  var BUILD = { title: bTitle, lab: bLab, book: bBook, habitat: bHab, games: bGames, shop: bShop, missions: bCalm, trophies: bCalm, settings: bCalm, parents: bCalm };

  /* ---------- choosing, painting and the loop ---------- */
  function sceneKey(name) {
    var k = name + '|' + W + 'x' + H + '|' + (fancy() ? 1 : 0) + '|' + partScale;
    if (name === 'habitat') k += '|' + habTheme();
    if (name === 'lab') { var c = cauldronPos(); k += '|' + Math.round(c.x / 24) + ',' + Math.round(c.y / 24); }
    return k;
  }
  function count(s) { var n = 0; if (s && s.groups) s.groups.forEach(function (g) { n += g.length; }); return n; }
  function select(name, force) {
    var k = sceneKey(name);
    if (!force && built[name] && built[name].k === k) { sc = built[name]; return; }
    var s;
    try { s = (BUILD[name] || plain)(name); } catch (x) { s = plain(); }
    var over = count(s) - CAP;                       // hard cap: 80 particles
    for (var i = s.groups.length - 1; i >= 0 && over > 0; i--) { var cut = Math.min(over, s.groups[i].length); s.groups[i].length -= cut; over -= cut; }
    s.k = k; built[name] = sc = s;
  }
  function paint(t, dt, still) {
    if (!ctx || !sc) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(sc.base, 0, 0);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    if (sc.draw) sc.draw(t, dt, still);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function drawStatic() { if (inited && sc && !rafId) { try { paint(1.7, 0, true); } catch (x) { /* ignore */ } } }
  function shouldRun() { return inited && !!sc && !!sc.draw && !!LOOPS[screen] && fancy() && !calm() && !document.hidden && !inGame(); }
  function update() {
    if (!inited) return;
    if (shouldRun()) { if (!rafId) { lastDraw = 0; rafId = requestAnimationFrame(loop); } }
    else {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (!document.hidden && !inGame()) drawStatic();
    }
  }
  function halve() { if (sc && sc.groups) sc.groups.forEach(function (g) { g.length = Math.ceil(g.length / 2); }); }
  function track(c, ts) {
    costs.push(c); if (costs.length > 60) costs.shift();
    var s = 0; for (var i = 0; i < costs.length; i++) s += costs[i];
    avgMs = s / costs.length;
    if (!winStart) winStart = ts;
    winSum += c; winN++;
    if (ts - winStart >= 3000) {
      if (winN && winSum / winN > 6 && partScale > 0.25) { partScale /= 2; halve(); }   // never touches the user's settings
      winStart = ts; winSum = 0; winN = 0;
    }
  }
  function slowTick() {
    if (screen !== 'lab') return;
    var c = { x: key.x, y: key.y }, n = cauldronPos();
    if (Math.abs(n.x - c.x) > 30 || Math.abs(n.y - c.y) > 30) select('lab');
    if (key.idle && keyProgress() >= 1 && key.to !== liquid()) light(null, 0.38, 500);
  }
  function loop(ts) {
    rafId = 0;
    if (!shouldRun()) { update(); return; }
    rafId = requestAnimationFrame(loop);
    if (lastDraw && ts - lastDraw < FRAME_MS - 4) return;     // 30 fps
    var dt = lastDraw ? Math.min(0.1, (ts - lastDraw) / 1000) : 0;
    lastDraw = ts;
    var a = performance.now();
    try { paint(ts / 1000, dt, false); } catch (x) { /* keep the game alive */ }
    track(performance.now() - a, ts);
    if (ts - slowAt > 1000) { slowAt = ts; slowTick(); }
  }
  function measure() {
    W = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    H = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
    K = 0.5 * Math.min(window.devicePixelRatio || 1, 2);
    var bw = Math.max(1, Math.round(W * K)), bh = Math.max(1, Math.round(H * K));
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  }
  function rebuild() {
    if (!inited) return;
    measure(); built = {};
    if (screen) select(screen, true);
    if (!rafId && !document.hidden) drawStatic();
    update();
  }
  function onResize() { clearTimeout(resizeTimer); resizeTimer = setTimeout(rebuild, 150); }

  /* ---------- public API ---------- */
  function init() {
    if (inited) return;
    try {
      cv = document.getElementById('sceneBg');
      if (!cv) { cv = document.createElement('canvas'); cv.id = 'sceneBg'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild); }
      var s = cv.style;
      s.position = 'fixed'; s.top = '0'; s.left = '0'; s.right = '0'; s.bottom = '0'; s.inset = '0';
      s.width = '100%'; s.height = '100%'; s.zIndex = '0'; s.pointerEvents = 'none'; s.display = 'block';
      ctx = cv.getContext('2d', { alpha: false }) || cv.getContext('2d');
      app = document.getElementById('app');
      // #app must paint above the fixed canvas: a positioned #app (no new stacking context) after it in the DOM does.
      if (app && getComputedStyle(app).position === 'static') app.style.position = 'relative';
      measure();
      if (!key.toSpr) setIdleKey();
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', onResize);
      document.addEventListener('visibilitychange', update);
      if (app && window.MutationObserver) new MutationObserver(update).observe(app, { attributes: true, attributeFilter: ['class'] });
      inited = true;
      if (screen) setScreen(screen);
    } catch (x) { inited = false; }
  }
  function setScreen(name) {
    if (name) screen = name;
    if (!inited || !screen) return;
    try {
      winStart = 0; winSum = 0; winN = 0; costs = [];
      select(screen);
      if (screen === 'lab' && key.idle && keyProgress() >= 1) setIdleKey();
      if (!document.hidden && !inGame()) paint(performance.now() / 1000, 0, !shouldRun());
      lastDraw = 0;
      update();
      var shown = screen;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {    // layout settles (fonts, slots): re-aim the lights
        if (screen !== shown) return;
        var before = sc; select(screen);
        if (sc !== before && !rafId) drawStatic();
      }, 400);
    } catch (x) { /* never break navigation */ }
  }
  function refresh() {
    if (!inited) return;
    try { built = {}; if (screen) select(screen, true); if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } drawStatic(); update(); } catch (x) { /* ignore */ }
  }
  function stats() {
    return { screen: screen, running: !!rafId, particles: count(sc), avgMs: Math.round(avgMs * 1000) / 1000, partScale: partScale, fancy: fancy(), calm: calm() };
  }

  return {
    init: init, setScreen: setScreen, refresh: refresh, light: light, stats: stats,
    kit: { dot: dot, bokeh: bokeh, glow: glow, star: star, ring: ring, beam: beam, shadow: shadow, hline: hline,
           makeParts: makeParts, drawParts: drawParts, drawLights: drawLights, drawBeams: drawBeams, L: L, B: B, mix: mix, rgba: rgba, rnd: rnd }
  };
})();
