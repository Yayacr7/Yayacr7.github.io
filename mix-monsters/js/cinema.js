/* =====================================================================
   MIX MONSTERS - cinema.js
   Cinematic moments: title intro, mixing sequence, discovery reveals
   (bigger for Epic / Legendary / Secret), known mixes, fizzles and the
   level-up. Storyboards: design/ART-DIRECTION.md section 7.
   API:
     MM.Cinema.init()                     once at start (main.js)
     MM.Cinema.title(bgEl)                every title view (main.js)
     MM.Cinema.mix(o)    -> { end() }     new-discovery suspense (lab.js)
     MM.Cinema.known(o, pop)              already-known mix (lab.js)
     MM.Cinema.fizzle()                   failed mix (lab.js)
     MM.Cinema.reveal(o) -> { close() }   reveal entrance (lab.js)
     MM.Cinema.levelUp(o) -> { close() }  level-up entrance (ui.js)
     MM.Cinema.elGlow(element), MM.Cinema.rgba(color, alpha)
   Rules: only transform and opacity animate (Web Animations API, so no
   fill-mode is left behind on game elements). Every cinematic node lives
   in a .cine-back (z 38) or .cine-front (z 47) layer that never takes
   clicks and is removed when the moment ends. Reduced motion = short
   opacity fades in place. Particles go through MM.UI (fancy off = /3).
   ===================================================================== */
window.MM = window.MM || {};

MM.Cinema = (function () {
  'use strict';
  var RG = { common: '#6FE38A', rare: '#4AB8FF', epic: '#B66CFF', legendary: '#FFB82E', secret: '#FF4FB0' };
  var RG2 = { common: '#C8F7D3', rare: '#BDE6FF', epic: '#4AB8FF', legendary: '#FFE38A', secret: '#59F0FF' };
  var EO = 'cubic-bezier(.16,1,.3,1)', EB = 'cubic-bezier(.34,1.56,.64,1)', EIO = 'cubic-bezier(.65,0,.35,1)';

  /* ---------------- helpers ---------------- */
  function S() { return (MM.state && MM.state.settings) || {}; }
  function RM() { return !!S().reducedMotion; }
  function calm() { return !!S().calmFlash; }
  function W() { return window.innerWidth || 800; }
  function H() { return window.innerHeight || 600; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function toRgb(c) {
    c = String(c || '').trim();
    var m = c.match(/^rgba?\(([^)]+)\)/i);
    if (m) { var p = m[1].split(',').map(parseFloat); return [p[0] | 0, p[1] | 0, p[2] | 0]; }
    c = c.replace('#', '');
    if (c.length === 3) c = c.replace(/./g, '$&$&');
    var n = parseInt(c.slice(0, 6), 16);
    if (isNaN(n)) n = 0x8BEA4E;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(c, a) { var r = toRgb(c); return 'rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + ')'; }
  function elGlow(e) {
    var E = MM.ELEMENTS && MM.ELEMENTS[e], c = E ? E.color : '#8BEA4E';
    return MM.Render && MM.Render.shade ? MM.Render.shade(c, 25) : c;
  }
  function light(hex, a, ms) { if (MM.Scene && MM.Scene.light) MM.Scene.light(hex, a, ms); }
  function shake(a) { if (!RM() && MM.UI && MM.UI.shake) MM.UI.shake(a); }
  function parts(list) { if (!RM() && MM.UI && MM.UI.particles) MM.UI.particles(list); }
  function sparkles(x, y, n, c) { if (!RM() && MM.UI) MM.UI.sparkles(x, y, n, c); }
  function confetti(x, y, n, cols) { if (!RM() && MM.UI) MM.UI.confetti(x, y, n, cols); }
  function tr(x, y) { return 'translate(' + (+x).toFixed(1) + 'px,' + (+y).toFixed(1) + 'px)'; }
  function place(x, y, w, h) { return 'left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px;width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px;'; }
  function mk(cls, parent, css) {
    var d = document.createElement('div');
    d.className = cls;
    if (css) d.style.cssText = css;
    if (parent) parent.appendChild(d);
    return d;
  }
  function layer(cls) { var d = mk(cls, document.getElementById('app') || document.body); /* inside #app: its z-indexes (modal 40) are in #app's stacking context */ d.setAttribute('aria-hidden', 'true'); return d; }
  function rm(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function rectOf(n) {
    if (!n || !n.getBoundingClientRect) return null;
    var r = n.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom } : null;
  }
  function animate(n, kf, o) {
    if (!n) return null;
    if (typeof n.animate === 'function') { try { return n.animate(kf, o); } catch (e) { /* old browser: fall through */ } }
    if (o && (o.fill === 'forwards' || o.fill === 'both')) {
      var last = kf[kf.length - 1];
      Object.keys(last).forEach(function (k) { if (k !== 'offset' && k !== 'easing') n.style[k] = last[k]; });
    }
    return null;
  }
  /* 3-layer display type (glow, depth, gradient face), section 3 of the art direction. */
  function tt(text, cls) {
    var t = MM.UI.esc(text);
    return '<span class="cine-tt ' + cls + '"><span class="g">' + t + '</span><span class="d">' + t + '</span><span class="f">' + t + '</span></span>';
  }
  /* The liquid surface of the cauldron on screen (viewBox 200x170, liquid at y 66). */
  function potPoint() {
    var r = rectOf(document.getElementById('cauldron'));
    if (!r) { var w = Math.min(220, W() * 0.45); return { x: W() / 2, y: H() * 0.72, w: w, h: w * 0.85, top: H() * 0.72 - w * 0.33 }; }
    return { x: r.left + r.width / 2, y: r.top + r.height * (66 / 170), w: r.width, h: r.height, top: r.top };
  }

  /* A run owns its timers, animations and nodes, so one call cleans it all. */
  function Run() {
    var timers = [], nodes = [], anims = [], alive = true, born = Date.now();
    var r = {
      t: function () { return Date.now() - born; },
      at: function (ms, fn) { if (alive) timers.push(setTimeout(function () { if (alive) fn(); }, Math.max(0, ms))); },
      add: function (n) { nodes.push(n); return n; },
      anim: function (n, kf, o) { var a = animate(n, kf, o); if (a) anims.push(a); return a; },
      stopTimers: function () { timers.forEach(clearTimeout); timers = []; },
      cancelAnims: function () { anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* gone */ } }); anims = []; },
      kill: function () { alive = false; r.stopTimers(); r.cancelAnims(); nodes.forEach(rm); nodes = []; },
      fadeOut: function (ms) {
        alive = false; r.stopTimers();
        var ns = nodes; nodes = [];
        ns.forEach(function (n) { animate(n, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); });
        setTimeout(function () { ns.forEach(rm); r.cancelAnims(); }, ms + 40);
      }
    };
    return r;
  }

  /* ---------------- particle recipes (drawn by MM.UI on #fx) ---------------- */
  function ring(x, y, r0, r1, ms, w0, w1, c, c2, sy) {
    var f = Math.max(6, Math.round(ms / 16.7));
    parts([{ k: 'r', x: x, y: y, vx: 0, vy: 0, g: 0, r0: r0, r1: r1, sy: sy || 1, life: f, max: f, w0: w0, w1: w1, c: c, c2: c2 || null }]);
  }
  function droplets(x, y, n, k, col) {
    var list = [];
    for (var i = 0; i < n; i++) list.push({ k: 'd', x: x + rnd(-28, 28) * k, y: y, vx: rnd(-3, 3), vy: -rnd(4, 7.5), g: 0.32, life: rnd(28, 40), s: rnd(2.5, 4.5) * Math.max(0.7, k), c: i % 3 ? col : '#FFFFFF' });
    parts(list);
  }
  function stream(x, y, spread, cols, n) {
    var list = [];
    for (var i = 0; i < n; i++) list.push({ k: 's', x: x + rnd(-spread, spread), y: y - rnd(0, 20), vx: rnd(-0.4, 0.4), vy: -rnd(7, 13), g: -0.06, life: rnd(35, 55), s: rnd(3, 6), c: cols[i % cols.length] });
    parts(list);
  }
  function orbit(cx, cy, rad, n, frames, inward, cols, sy) {
    var list = [];
    for (var i = 0; i < n; i++) {
      var r0 = rad * rnd(0.85, 1.1);
      list.push({ k: 'o', cx: cx, cy: cy, x: cx, y: cy, vx: 0, vy: 0, g: 0, ang: i / n * Math.PI * 2 + rnd(0, 0.5), rad: r0, va: rnd(0.09, 0.15), vr: inward ? -r0 / frames : 0, sy: sy || 1, life: frames, s: rnd(3.5, 6.5), c: cols[i % cols.length] });
    }
    parts(list);
  }

  /* ---------------- reusable pieces ---------------- */
  /* Local radial burst: about 20% of the screen area at most, never full-screen.
     Gentle flashes: a 40% color tint with no white core. */
  function burst(run, parent, x, y, color, peak, ms) {
    var D = Math.min(Math.sqrt(W() * H() / Math.PI) * 0.9, 560);
    var bg = calm()
      ? 'radial-gradient(closest-side,' + rgba(color, 0.4) + ',' + rgba(color, 0.18) + ' 55%,' + rgba(color, 0) + ')'
      : 'radial-gradient(closest-side,rgba(255,255,255,.95),' + rgba(color, 0.85) + ' 30%,' + rgba(color, 0.25) + ' 65%,' + rgba(color, 0) + ')';
    var b = mk('cine-burst', parent, place(x - D / 2, y - D / 2, D, D) + 'background:' + bg);
    run.anim(b, [{ opacity: peak, transform: 'scale(.35)' }, { opacity: 0, transform: 'scale(1)' }], { duration: ms, easing: EO, fill: 'forwards' });
    return b;
  }
  /* God rays: a conic fan masked to a soft circle; the wrapper takes the
     entrance animation, the inner element spins (CSS, static when fancy is off). */
  function raysEl(parent, x, y, size, c1, c2, n, spinSec) {
    var wrap = mk('cine-rays-wrap', parent, place(x - size / 2, y - size / 2, size, size));
    var step = 360 / n, w = step * 0.3, e = w + 1.5;
    var grad = c2
      ? 'repeating-conic-gradient(from 0deg,' + rgba(c1, 0.55) + ' 0deg ' + w + 'deg,' + rgba(c1, 0) + ' ' + e + 'deg ' + step + 'deg,' + rgba(c2, 0.5) + ' ' + step + 'deg ' + (step + w) + 'deg,' + rgba(c2, 0) + ' ' + (step + e) + 'deg ' + (2 * step) + 'deg)'
      : 'repeating-conic-gradient(from 0deg,' + rgba(c1, 0.55) + ' 0deg ' + w + 'deg,' + rgba(c1, 0) + ' ' + e + 'deg ' + step + 'deg)';
    mk('cine-rays', wrap, 'background:' + grad + ';animation-duration:' + spinSec + 's');
    return wrap;
  }
  function beamEl(parent, x, top, bottom, width, bg) {
    return mk('cine-beam' + (calm() ? ' calm' : ''), parent, place(x - width / 2, top, width, bottom - top) + 'background:' + bg);
  }
  function flyer(parent, src, r) {
    var f = mk('cine-fly', parent, place(r.left, r.top, r.width, r.height));
    var im = new Image(); im.alt = ''; im.src = src;
    f.appendChild(im);
    return f;
  }
  /* A monster leaves a slot on a curved arc into the pot (rotate, shrink, fade). */
  function arcInto(run, parent, src, r, tx, ty, dur, rot) {
    var f = flyer(parent, src, r);
    var dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2);
    var cx = dx * 0.5, cy = Math.min(0, dy) - Math.max(36, Math.abs(dx) * 0.3);
    var kf = [];
    for (var i = 0; i <= 8; i++) {
      var o = i / 8, t = Math.pow(o, 1.3), u = 1 - t;
      kf.push({ offset: o, transform: tr(2 * u * t * cx + t * t * dx, 2 * u * t * cy + t * t * dy) + ' rotate(' + (rot * t).toFixed(1) + 'deg) scale(' + (1 - 0.4 * t).toFixed(3) + ')', opacity: o < 0.7 ? 1 : +(1 - (o - 0.7) / 0.3).toFixed(3) });
    }
    run.anim(f, kf, { duration: dur, fill: 'forwards' });
    return f;
  }
  function spiralSVG() {
    var d = '';
    for (var k = 0; k < 2; k++) {
      var pts = [];
      for (var i = 0; i <= 28; i++) { var t = i / 28, a = k * Math.PI + t * Math.PI * 2.4, r = 4 + t * 44; pts.push((50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)); }
      d += 'M' + pts.join(' L') + ' ';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + d + '" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  /* Spin speeds up from 1 turn/600ms to 1 turn/250ms over 1000ms, then holds. */
  function vortexFrames() {
    var f = [];
    for (var i = 0; i <= 12; i++) {
      var t = i / 12 * 1250, a = t <= 1000 ? 0.6 * t + 0.00042 * t * t : 1020 + 1.44 * (t - 1000);
      f.push({ offset: i / 12, transform: 'rotate(' + a.toFixed(1) + 'deg)' });
    }
    return f;
  }
  function titleCard(parent, banner, name, rar, top) {
    var root = mk('cine-title', parent, 'top:' + Math.round(top) + 'px');
    root.innerHTML = '<div class="cine-tb">' + tt(banner, 'banner ' + rar) + '</div><div class="cine-tn">' + tt(name, 'name ' + rar) + '</div>';
    return { root: root, b: root.firstChild.firstChild, n: root.lastChild.firstChild };
  }

  /* ---------------- input guard ----------------
     While a reveal or level-up is still arriving (.cine-lock), a tap on the
     backdrop must not close it. Taps become "skip" where that is allowed. */
  function onGuardClick(e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains('cine-lock')) return;
    e.preventDefault(); e.stopPropagation();
    if (typeof t._cineSkip === 'function') t._cineSkip();
  }
  function onGuardKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var a = document.activeElement, b = a && a.closest ? a.closest('.modal-back.cine-lock') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (e.type === 'keydown' && !e.repeat && typeof b._cineSkip === 'function') b._cineSkip();
  }
  var inited = false;
  function init() {
    if (inited) return;
    inited = true;
    window.addEventListener('click', onGuardClick, true);
    window.addEventListener('keydown', onGuardKey, true);
    window.addEventListener('keyup', onGuardKey, true);
  }

  /* ---------------- (a) title intro ---------------- */
  var titleSeen = false, titleRun = null, titleTimer = 0;
  function title(bg) {
    var scr = document.getElementById('screen-title');
    if (!scr) return;
    stopTitle(false);
    var first = !titleSeen;
    titleSeen = true;
    scr.classList.remove('ti-again', 'ti-fast', 'ti-play');
    if (!first || RM()) { // later visits and reduced motion: end state with a 300ms fade
      void scr.offsetWidth;
      scr.classList.add('ti-again');
      clearTimeout(titleTimer);
      titleTimer = setTimeout(function () { scr.classList.remove('ti-again'); }, 340);
      return;
    }
    var run = Run();
    titleRun = run;
    var cover = run.add(mk('cine-ti-cover', null));
    cover.setAttribute('aria-hidden', 'true');
    scr.insertBefore(cover, scr.firstChild);
    var logo = scr.querySelector('.big-logo');
    if (logo) run.add(mk('cine-ti-glow', logo)).setAttribute('aria-hidden', 'true');
    scr.classList.add('ti-play');
    var w = W();
    var mons = bg ? [].slice.call(bg.querySelectorAll('.tmon')) : [];
    mons.forEach(function (m, i) {
      if (i >= 6) { run.anim(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 2000, fill: 'backwards' }); return; }
      var r = m.getBoundingClientRect();
      var fromLeft = r.left + r.width / 2 < w / 2;
      var sx = fromLeft ? -(r.right + 40) : (w - r.left + 40), sy = 50 + (i % 3) * 40;
      var cx = sx * 0.35, cy = -90 - (i % 2) * 40, rot = fromLeft ? -40 : 40;
      var kf = [];
      for (var j = 0; j <= 6; j++) {
        var o = j / 6, t = 1 - Math.pow(1 - o, 2), u = 1 - t;
        kf.push({ offset: +(o * 0.833).toFixed(3), transform: tr(u * u * sx + 2 * u * t * cx, u * u * sy + 2 * u * t * cy) + ' rotate(' + (rot * u).toFixed(1) + 'deg) scale(' + (0.7 + 0.3 * t).toFixed(3) + ')', opacity: o < 0.2 ? +(o / 0.2).toFixed(2) : 1 });
      }
      kf.push({ offset: 0.9, transform: 'translate(0px,0px) rotate(0deg) scale(1.12,.88)', opacity: 1 });
      kf.push({ offset: 1, transform: 'translate(0px,0px) rotate(0deg) scale(1,1)', opacity: 1 });
      run.anim(m, kf, { duration: 720, delay: 1300 + i * 90, fill: 'backwards' });
    });
    run.at(2520, function () { stopTitle(false); });
    window.addEventListener('pointerdown', onTitleInput, true);
    window.addEventListener('keydown', onTitleInput, true);
  }
  function onTitleInput() { if (titleRun) stopTitle(true); }
  function stopTitle(fast) {
    window.removeEventListener('pointerdown', onTitleInput, true);
    window.removeEventListener('keydown', onTitleInput, true);
    if (!titleRun) return;
    var run = titleRun;
    titleRun = null;
    run.kill();
    var scr = document.getElementById('screen-title');
    if (!scr) return;
    scr.classList.remove('ti-play');
    if (fast) {
      void scr.offsetWidth;
      scr.classList.add('ti-fast');
      clearTimeout(titleTimer);
      titleTimer = setTimeout(function () { scr.classList.remove('ti-fast'); }, 180);
    }
  }

  /* ---------------- (b) mixing sequence (1500ms) ---------------- */
  function mix(o) {
    var run = Run();
    var handle = { end: function () { run.kill(); } };
    var eg = elGlow(MM.MONSTERS[o.result].element);
    var pot = potPoint(), k = pot.w / 200;
    var svg = document.querySelector('#cauldron svg');
    light(eg, 0.9, RM() ? 300 : 1200);
    var L = run.add(layer('cine-back'));
    var bw = pot.w * 0.7, bh = Math.max(110, pot.w * 1.25);
    var beam = beamEl(L, pot.x, pot.y - bh, pot.y, bw, 'linear-gradient(to top,' + rgba(eg, 0.9) + ',' + rgba(eg, 0.45) + ' 45%,' + rgba(eg, 0) + ')');
    if (RM()) { run.anim(beam, [{ opacity: 0 }, { opacity: 0.6 }], { duration: 250, fill: 'forwards' }); return handle; }
    // 0-250: both monsters arc from the slots into the pot
    (o.from || []).forEach(function (r, i) { if (r) arcInto(run, L, MM.Render.url(i ? o.b : o.a, 80), r, pot.x, pot.y - 6 * k, 250, i ? 20 : -20); });
    // 250: SPLASH
    run.at(250, function () {
      shake(0.12);
      droplets(pot.x, pot.y, 12, k, eg);
      ring(pot.x, pot.y, 30 * k, 90 * k, 300, 4, 1, calm() ? rgba(eg, 0.4) : 'rgba(255,255,255,.9)', null, 0.22);
      if (svg) run.anim(svg, [{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: 0.35 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
      orbit(pot.x, pot.y - 8 * k, pot.w * 0.8, 8, 45, true, [eg, '#FFFFFF'], 0.45);
    });
    run.at(550, function () { orbit(pot.x, pot.y - 8 * k, pot.w * 0.8, 8, 45, true, [eg, '#FFFFFF'], 0.45); });
    run.at(850, function () { orbit(pot.x, pot.y - 8 * k, pot.w * 0.8, 8, 40, true, ['#FFFFFF', eg], 0.45); });
    // 250-1500: VORTEX on the liquid surface (an ellipse: rx 74, ry 15 in pot space)
    var vr = 74 * k * 0.9;
    var vx = mk('cine-vortex', L, place(pot.x - vr, pot.y - vr, vr * 2, vr * 2) + 'transform:scaleY(' + (15 / 74).toFixed(3) + ')');
    var spin = mk('cine-spin', vx);
    spin.innerHTML = spiralSVG();
    run.anim(vx, [{ opacity: 0 }, { opacity: 0.8 }], { duration: 200, delay: 250, fill: 'both' });
    run.anim(spin, vortexFrames(), { duration: 1250, delay: 250, fill: 'both' });
    // light column: 40% -> 70% of the pot, then narrows to 30% and brightens
    run.anim(beam, [
      { opacity: 0, transform: 'scaleX(.57) scaleY(.3)' },
      { opacity: 0.6, transform: 'scaleX(1) scaleY(1)', offset: 0.52 },
      { opacity: 1, transform: 'scaleX(.43) scaleY(1.06)', offset: 0.92 },
      { opacity: 1, transform: 'scaleX(.43) scaleY(1.06)' }
    ], { duration: 1250, delay: 250, fill: 'both' });
    // 900-1400: ANTICIPATION (slow squash, darker edges, small rumble), 1400-1500 held beat
    var vig = mk('cine-vignette', L);
    run.anim(vig, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 900, fill: 'both' });
    run.at(900, function () {
      if (svg) run.anim(svg, [{ transform: 'none' }, { transform: 'scale(1.06,.94)', offset: 0.83 }, { transform: 'scale(1.06,.94)' }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' });
      shake(0.12);
    });
    run.at(1050, function () { shake(0.12); });
    run.at(1200, function () { shake(0.12); });
    return handle;
  }

  /* ---------------- (g) known mix and fizzle ---------------- */
  function known(o, pop) {
    var eg = elGlow(MM.MONSTERS[o.result].element);
    if (RM()) { pop(); light(eg, 0.53, 100); setTimeout(function () { light(null, 0.38, 300); }, 300); return; }
    var run = Run(), pot = potPoint(), k = pot.w / 200;
    var L = run.add(layer('cine-back'));
    (o.from || []).forEach(function (r, i) { if (r) arcInto(run, L, MM.Render.url(i ? o.b : o.a, 80), r, pot.x, pot.y - 6 * k, 150, i ? 20 : -20); });
    run.at(150, function () {
      ring(pot.x, pot.y, 24 * k, 70 * k, 260, 3, 1, calm() ? rgba(eg, 0.4) : 'rgba(255,255,255,.85)', null, 0.22);
      sparkles(pot.x, pot.y - 20, 14, eg);
      shake(0.12);
      pop();
      light(eg, 0.53, 100);
      run.at(260, function () { sparkles(pot.x + pot.w * 0.1, pot.top + pot.h * 0.02, 5, '#FFFFFF'); }); // glint on the result
    });
    run.at(450, function () { light(null, 0.38, 300); });
    run.at(800, function () { run.kill(); });
  }
  function fizzle() {
    light('#8A8A9A', 0.2, 120);
    setTimeout(function () { light(null, 0.38, 500); }, 400);
  }

  /* ---------------- (c)(d)(e) reveals ----------------
     The modal exists from t=0 (the tests and screen readers need it); the
     cinema hides its parts with backwards-filled animations and brings them
     in on the storyboard's beats. t=0 here is the moment reveal() runs
     (after the 140ms wind-up for epic and up). */
  var curReveal = null;
  function reveal(o) {
    if (curReveal) curReveal.kill();
    var run = Run();
    var rar = o.rarity, big = rar === 'legendary' || rar === 'secret', ep = rar === 'epic';
    var rc = RG[rar] || RG.common, rc2 = RG2[rar] || '#FFFFFF', eg = elGlow(o.element);
    var back = o.back, card = o.box, body = o.body, img = o.img;
    var closed = false, ended = false, transient = [], wd = 0;
    var handle = {
      close: function () {
        if (closed) return;
        closed = true; clearInterval(wd);
        if (curReveal === handle) curReveal = null;
        back._cineSkip = null;
        finishFlag();
        run.fadeOut(200);
      },
      kill: function () {
        if (closed) return;
        closed = true; clearInterval(wd);
        if (curReveal === handle) curReveal = null;
        back._cineSkip = null;
        run.kill();
      }
    };
    curReveal = handle;
    wd = setInterval(function () { if (!back.isConnected) handle.close(); }, 300);
    back.classList.add('cine', 'cine-lock');
    var L = run.add(layer('cine-back')), F = run.add(layer('cine-front'));
    var pot = potPoint();
    var ir = rectOf(img) || { left: W() / 2 - 90, top: H() * 0.3 - 90, width: 180, height: 180 };
    var sc = { x: ir.left + ir.width / 2, y: ir.top + ir.height / 2 };
    var cr = rectOf(card);
    if (cr) card.style.transformOrigin = '50% ' + Math.round(sc.y - cr.top) + 'px';
    var banner = body.querySelector('.new-banner'), mw = body.querySelector('.mon-wrap'), name = body.querySelector('h2');
    var pills = body.querySelector('.pills'), row = body.querySelector('.row');
    var rest = [].filter.call(body.children, function (n) { return n !== banner && n !== mw && n !== name && n !== pills && n !== row; });
    var auras = mw ? [].filter.call(mw.children, function (n) { return n !== img; }) : [];
    var dim = mk('cine-dim', L);
    var cols = [rc, '#FFFFFF', rc2, '#FFD25A'];

    if (RM()) reduced();
    else if (big) bigOne();
    else if (ep) epicOne();
    else smallOne();
    return handle;

    function live() { back.classList.remove('cine-lock'); }
    function keep(n) { transient.push(n); return n; }
    function cleanup() { transient.forEach(rm); transient = []; }
    function finishFlag() {
      if (big && MM.state && !MM.state.seenBigReveal) {
        MM.state.seenBigReveal = true;
        if (MM.Storage && MM.Storage.saveSoon) MM.Storage.saveSoon(MM.state);
      }
    }
    function swapIn(fly) { img.style.opacity = ''; if (!RM()) img.classList.add('cine-idle'); rm(fly); }
    function rise(n, d) {
      if (n) run.anim(n, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: d, easing: EO, fill: 'backwards' });
    }
    // name, pills (staggered), the buttons, then the rest
    function content(t0, step) {
      var i = 0;
      rise(name, t0);
      if (pills) [].forEach.call(pills.children, function (p) { i++; rise(p, t0 + step * i); });
      rise(row, t0 + step);
      rest.forEach(function (n, j) { rise(n, t0 + step * (i + 1 + j)); });
    }
    function slam(n, d) {
      if (!n) return;
      var end = getComputedStyle(n).transform;
      run.anim(n, [{ opacity: 0, transform: 'scale(1.6) rotate(-8deg)' }, { opacity: 1, transform: !end || end === 'none' ? 'none' : end }], { duration: 220, delay: d, easing: EB, fill: 'backwards' });
    }
    function cardIn(d, from, ms, ease) {
      run.anim(card, [{ opacity: 0, transform: 'scale(' + from + ')' }, { opacity: 1, transform: 'none' }], { duration: ms, delay: d, easing: ease || EB, fill: 'backwards' });
    }
    function aurasIn(d) {
      auras.forEach(function (a) { var op = getComputedStyle(a).opacity; run.anim(a, [{ opacity: 0 }, { opacity: op }], { duration: 300, delay: d, fill: 'backwards' }); });
    }
    function stayRays(op, delay) {
      var size = Math.max(480, cr ? Math.max(cr.width, cr.height) * 1.5 : 600);
      var s = raysEl(L, sc.x, sc.y, size, rc, rar === 'secret' ? RG2.secret : null, 14, 30);
      run.anim(s, [{ opacity: 0 }, { opacity: op }], { duration: 300, delay: delay, fill: 'forwards' });
      return s;
    }

    /* Reduced motion: opacity fades only, final positions, done by ~850ms. */
    function reduced() {
      var at = big ? 600 : 0;
      img.style.opacity = '';
      run.anim(dim, [{ opacity: 0 }, { opacity: 0.66 }], { duration: 250, fill: 'forwards' });
      run.anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: at, fill: 'backwards' });
      light(big ? rc : eg, 1, 100);
      run.at(150, function () { light(null, 0.38, 600); });
      if (big) {
        var tc = titleCard(F, o.banner, o.name, rar, H() * 0.4);
        [keep(mk('cine-bar top', F)), keep(mk('cine-bar bot', F)), keep(tc.root)].forEach(function (n) {
          run.anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'both' });
          run.anim(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 600, fill: 'forwards' });
        });
        stayRays(0.25, 600);
      }
      run.at(at + 100, live);
      run.at(at + 300, function () { ended = true; finishFlag(); cleanup(); });
    }

    /* (c) Common / Rare: burst at the pot, the monster launches onto the card. */
    function smallOne() {
      run.anim(dim, [{ opacity: 0 }, { opacity: 0.62 }], { duration: 300, fill: 'forwards' });
      keep(burst(run, L, pot.x, pot.y, eg, 0.8, 300));
      sparkles(pot.x, pot.y - 10, rar === 'rare' ? 36 : 24, eg);
      shake(0.2);
      light(eg, 1, 100);
      run.at(150, function () { light(null, 0.38, 900); });
      img.style.opacity = '0';
      var f = keep(flyer(F, img.src, ir)), fi = f.firstChild;
      run.anim(f, [{ transform: tr(pot.x - sc.x, pot.y - sc.y), opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: tr(0, 0), opacity: 1 }], { duration: 350, easing: EO, fill: 'both' });
      run.anim(fi, [{ transform: 'scale(.3)', easing: EO }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'scale(1.15,.85)', offset: 0.8 }, { transform: 'scale(.95,1.05)', offset: 0.9 }, { transform: 'scale(1)' }], { duration: 500, fill: 'both' });
      cardIn(300, 0.9, 350);
      slam(banner, 300);
      content(500, 50);
      run.at(600, live);
      run.at(650, function () { swapIn(f); });
      aurasIn(900);
      run.at(900, function () { confetti(sc.x, sc.y, rar === 'rare' ? 60 : 40, cols); });
      run.at(1300, function () { ended = true; cleanup(); });
    }

    /* (d) Epic: violet beam, the monster rises with a wobble, rays, card. */
    function epicOne() {
      keep(burst(run, L, pot.x, pot.y, eg, 0.85, 350));
      shake(0.35);
      ring(pot.x, pot.y, 20, 0.6 * Math.min(W(), H()), 450, 6, 1, calm() ? rgba(rc, 0.4) : rc);
      light(eg, 1, 100);
      run.at(200, function () { light(null, 0.38, 900); });
      var top = Math.min(sc.y - ir.height * 0.9, pot.y - 160);
      var beam = keep(beamEl(L, pot.x, top, pot.y, Math.max(70, pot.w * 0.5), 'linear-gradient(to top,' + rgba(rc, 0.9) + ',' + rgba(rc, 0.55) + ' 50%,' + rgba(rc, 0) + ')'));
      run.anim(beam, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 0.85, transform: 'scaleY(1)' }], { duration: 220, easing: EO, fill: 'forwards' });
      run.anim(beam, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 260, delay: 760, fill: 'forwards' });
      img.style.opacity = '0';
      var f = keep(flyer(F, img.src, ir)), fi = f.firstChild;
      run.anim(f, [{ transform: tr(pot.x - sc.x, pot.y - sc.y), opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: tr(0, 0), opacity: 1 }], { duration: 560, easing: EO, fill: 'both' });
      run.anim(fi, [
        { transform: 'scale(.4) rotate(0deg)' }, { transform: 'scale(.75) rotate(-6deg)', offset: 0.2 },
        { transform: 'scale(1.05) rotate(5deg)', offset: 0.4 }, { transform: 'scale(1.25) rotate(0deg)', offset: 0.58 },
        { transform: 'scale(1.25) rotate(-2deg)', offset: 0.79 }, { transform: 'scale(1.05,.92) rotate(0deg)', offset: 0.88 },
        { transform: 'scale(.97,1.04) rotate(0deg)', offset: 0.95 }, { transform: 'scale(1) rotate(0deg)' }
      ], { duration: 960, fill: 'both' });
      run.at(100, function () { orbit(sc.x, sc.y, ir.width * 0.62, 12, 50, false, ['#E0C2FF', '#FFFFFF', rc], 0.55); });
      run.anim(dim, [{ opacity: 0 }, { opacity: 0.55 }], { duration: 200, delay: 560, fill: 'both' });
      var rays = raysEl(L, sc.x, sc.y, Math.max(W(), H()) * 0.9, rc, null, 14, 18);
      run.anim(rays, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0.8, transform: 'scale(1)' }], { duration: 300, delay: 560, easing: EO, fill: 'both' });
      run.anim(rays, [{ opacity: 0.8 }, { opacity: 0.35 }], { duration: 400, delay: 1260, fill: 'forwards' });
      cardIn(760, 0.9, 260);
      slam(banner, 760);
      content(960, 60);
      run.at(960, function () { swapIn(f); live(); confetti(sc.x, sc.y, 90, ['#B66CFF', '#FFFFFF', '#FFD25A', '#E0C2FF']); });
      aurasIn(1000);
      run.at(1360, function () { sparkles(sc.x, sc.y, 24, '#E0C2FF'); sparkles(sc.x, sc.y, 10, '#FFFFFF'); });
      run.at(1700, function () { ended = true; cleanup(); });
    }

    /* (e) Legendary / Secret: letterbox, column of light, the one flash,
       shockwaves, silhouette wipe, title card, then the card. */
    function bigOne() {
      var sec = rar === 'secret';
      var hx = W() / 2, hy = H() * 0.44, hdx = hx - sc.x, hdy = hy - sc.y;
      var bars = [keep(mk('cine-bar top', F)), keep(mk('cine-bar bot', F))];
      var spot = keep(mk('cine-dim spot', L, 'background:radial-gradient(circle at ' + Math.round(pot.x) + 'px ' + Math.round(pot.y) + 'px,rgba(14,10,36,0) 0,rgba(14,10,36,0) ' + Math.round(pot.w * 0.55) + 'px,rgba(14,10,36,1) ' + Math.round(pot.w * 1.25) + 'px)'));
      var bw = Math.max(80, pot.w * 0.62);
      var beam = keep(beamEl(L, pot.x, -40, pot.y, bw, sec
        ? 'linear-gradient(to top,' + rgba(RG.secret, 0.95) + ',' + rgba('#B66CFF', 0.7) + ' 45%,' + rgba(RG2.secret, 0.65) + ' 75%,' + rgba(RG2.secret, 0.25) + ')'
        : 'linear-gradient(to top,' + rgba(rc, 0.95) + ',' + rgba(rc2, 0.75) + ' 55%,' + rgba(rc2, 0.3) + ')'));
      var prays = keep(raysEl(L, pot.x, pot.y, Math.sqrt(W() * W() + H() * H()) * 1.5, rc, sec ? RG2.secret : null, 14, 30));
      var stay = stayRays(0.25, 1760);
      var hero = keep(mk('cine-hero', F, place(ir.left, ir.top, ir.width, ir.height) + 'opacity:0'));
      hero.innerHTML = '<img class="sil" alt="" src="' + MM.Render.url(o.id, 200, { silhouette: true }) + '"><img class="col" alt="" src="' + img.src + '"><i class="cine-wipe"></i>';
      var col = hero.querySelector('.col'), wipe = hero.querySelector('.cine-wipe');
      if (calm()) wipe.style.background = 'linear-gradient(180deg,' + rgba(rc, 0) + ',' + rgba(rc, 0.4) + ' 50%,' + rgba(rc, 0) + ')';
      var tcTop = Math.min(hy + ir.height * 0.65 + 6, H() * 0.91 - 130);
      var tc = titleCard(F, o.banner, o.name, rar, tcTop);
      keep(tc.root);
      img.style.opacity = '0';

      // 0-260 (140-400): letterbox + darkened world with a spotlight on the pot
      run.anim(spot, [{ opacity: 0 }, { opacity: 0.78 }], { duration: 260, easing: EO, fill: 'forwards' });
      run.anim(bars[0], [{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 260, easing: EO, fill: 'both' });
      run.anim(bars[1], [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 260, easing: EO, fill: 'both' });
      light(rc, 0.6, 260);
      shake(0.1);
      // 260-860 (400-1000): the column erupts, rays fan out, rumble rises, particles stream up
      run.anim(beam, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 240, delay: 260, easing: EO, fill: 'both' });
      run.anim(prays, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.85, transform: 'scale(1)' }], { duration: 600, delay: 260, easing: EO, fill: 'both' });
      for (var q = 0; q < 6; q++) run.at(300 + q * 100, function () { shake(0.2); stream(pot.x, pot.y, bw * 0.3, [rc, rc2, '#FFFFFF'], 5); });
      // 860 (1000): the one flash + 2 shockwaves; the lit silhouette appears center at 1.3x
      run.at(860, function () {
        MM.UI.flash(true);
        var diag = Math.sqrt(W() * W() + H() * H());
        ring(hx, hy, 30, diag * 1.2, 600, 16, 2, calm() ? rgba(rc, 0.4) : rc, calm() ? null : '#FFFFFF');
        run.at(120, function () { ring(hx, hy, 30, diag * 1.2, 600, 12, 2, calm() ? rgba(rc2, 0.4) : rc2, calm() ? null : '#FFFFFF'); });
        shake(0.6);
        light(rc, 1, 100);
        run.at(240, function () { light(null, 0.38, 900); });
      });
      run.anim(hero, [{ opacity: 0, transform: tr(hdx, hdy) + ' scale(1.15)' }, { opacity: 1, transform: tr(hdx, hdy) + ' scale(1.3)' }], { duration: 160, delay: 860, easing: EO, fill: 'forwards' });
      // 1110-1360 (1250-1500): light wipe bottom -> top reveals the colors
      run.anim(col, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }], { duration: 250, delay: 1110, easing: 'ease-in-out', fill: 'forwards' });
      run.anim(wipe, [{ opacity: 1, transform: 'translateY(' + Math.round(ir.height) + 'px)' }, { opacity: 1, transform: 'translateY(0px)', offset: 0.9 }, { opacity: 0, transform: 'translateY(0px)' }], { duration: 280, delay: 1110, easing: 'ease-in-out', fill: 'forwards' });
      var hw = ir.width * 0.65, hh = ir.height * 0.65;
      [0, 1, 2, 3].forEach(function (j) {
        run.at(1110 + j * 70, function () { var y = hy + hh - (j + 0.5) / 4 * 2 * hh; sparkles(hx + rnd(-hw, hw) * 0.7, y, 3, '#FFFFFF'); sparkles(hx + rnd(-hw, hw) * 0.7, y, 3, rc2); });
      });
      // 1360-1760 (1500-1900): TITLE CARD
      run.anim(tc.root, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 1360, fill: 'forwards' });
      run.anim(tc.b, [{ opacity: 0, transform: 'scale(1.6) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1) rotate(-3deg)' }], { duration: 220, delay: 1360, easing: EB, fill: 'backwards' });
      run.anim(tc.n, [{ opacity: 0, transform: 'scale(1.1)', letterSpacing: '.3em' }, { opacity: 1, transform: 'scale(1)', letterSpacing: '.04em' }], { duration: 400, delay: 1420, easing: EO, fill: 'backwards' });
      run.anim(tc.root, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 220, delay: 1760, fill: 'forwards' });
      // 1760-2160 (1900-2300): bars retract, the monster settles into the card, the card assembles
      run.anim(bars[0], [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 240, delay: 1760, easing: EIO, fill: 'forwards' });
      run.anim(bars[1], [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 240, delay: 1760, easing: EIO, fill: 'forwards' });
      run.anim(beam, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1760, fill: 'forwards' });
      run.anim(prays, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 400, delay: 1760, fill: 'forwards' });
      run.anim(spot, [{ opacity: 0.78 }, { opacity: 0 }], { duration: 400, delay: 1760, fill: 'forwards' });
      run.anim(dim, [{ opacity: 0 }, { opacity: 0.66 }], { duration: 400, delay: 1760, fill: 'forwards' });
      run.anim(hero, [{ opacity: 1, transform: tr(hdx, hdy) + ' scale(1.3)' }, { opacity: 1, transform: 'translate(0px,0px) scale(1)' }], { duration: 400, delay: 1760, easing: EIO, fill: 'forwards' });
      cardIn(1760, 0.94, 400, EO);
      rise(banner, 1760);
      content(1820, 60);
      // 2160 (2300): card readable; 2160-2860 confetti, rays stay at .25 behind it
      run.at(2160, function () {
        ended = true; back._cineSkip = null;
        swapIn(hero); live(); finishFlag();
        confetti(sc.x, sc.y, 140, cols);
      });
      run.at(2500, cleanup);
      // After the first-ever big reveal, a tap from 400ms (storyboard) jumps to the 2300 state.
      back._cineSkip = function () {
        if (ended || closed || !(MM.state && MM.state.seenBigReveal) || run.t() < 260) return;
        ended = true; back._cineSkip = null;
        run.stopTimers(); run.cancelAnims();
        cleanup();
        dim.style.opacity = '0.66';
        stay.style.opacity = '0.25';
        img.style.opacity = '';
        img.classList.add('cine-idle');
        run.anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'backwards' });
        live(); finishFlag();
        light(null, 0.38, 400);
        confetti(sc.x, sc.y, 140, cols);
      };
    }
  }

  /* ---------------- (f) level-up ---------------- */
  function levelUp(o) {
    var run = Run(), back = o.back, card = o.box, closed = false, hot = null, wd = 0;
    var handle = {
      close: function () {
        if (closed) return;
        closed = true; clearInterval(wd);
        run.stopTimers();
        if (hot && hot.parentNode) { // after closing: the XP bar drains to 0 with a sheen
          [].slice.call(hot.parentNode.children).forEach(function (n) { if (n !== hot) rm(n); });
          hot.classList.add('drain');
          animate(hot, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(0)', opacity: 0.5 }], { duration: 450, easing: EIO, fill: 'forwards' });
          setTimeout(function () { run.kill(); }, 480);
        } else run.kill();
      }
    };
    wd = setInterval(function () { if (!back.isConnected) handle.close(); }, 300);
    back.classList.add('cine', 'cine-lock');
    var gem = card.querySelector('.cine-gem'), slot = gem ? gem.parentNode : null;
    var rays = card.querySelector('.cine-lvrays'), banWrap = card.querySelector('.cine-lvl-wrap');
    var ban = banWrap ? banWrap.querySelector('.cine-tt') : null;
    var urow = card.querySelector('.cine-unlocks'), row = card.querySelector('.row');
    var icons = urow ? [].slice.call(urow.children) : [];
    var rest = [].filter.call(card.children, function (n) { return n !== slot && n !== banWrap && n !== urow && n !== row && !n.classList.contains('x'); });
    if (RM()) {
      run.anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'backwards' });
      run.at(250, function () { back.classList.remove('cine-lock'); });
      return handle;
    }
    var F = run.add(layer('cine-front'));
    var gr = rectOf(gem), cr = rectOf(card);
    if (gr && cr) card.style.transformOrigin = '50% ' + Math.round(gr.top + gr.height / 2 - cr.top) + 'px';
    run.anim(card, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EB, fill: 'backwards' });
    // 0-200: the XP bar fills and turns white-hot, its head bursts into sparkles
    var xb = document.getElementById('xpBar'), xr = rectOf(xb), xf = rectOf(document.getElementById('xpFill'));
    var app = document.getElementById('app');
    if (xr && !(app && app.classList.contains('in-game')) && getComputedStyle(xb).visibility !== 'hidden') {
      hot = mk('cine-xphot', F, place(xr.left, xr.top, xr.width, xr.height));
      var p0 = xf ? Math.max(0.03, Math.min(1, xf.width / xr.width)) : 0.03;
      run.anim(hot, [{ transform: 'scaleX(' + p0.toFixed(3) + ')', opacity: 0.7 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
      run.at(200, function () { sparkles(xr.right - 4, xr.top + xr.height / 2, 12, '#FFFFFF'); sparkles(xr.right - 4, xr.top + xr.height / 2, 8, '#59F0FF'); });
    }
    // 200-500: the level gem flies from the header to the card, growing, digits roll old -> new
    if (gem) run.anim(gem, [{ opacity: 0 }, { opacity: 1 }], { duration: 80, delay: 500, fill: 'backwards' });
    if (gr) {
      var fly = mk('cine-gemfly', F, place(gr.left, gr.top, gr.width, gr.height));
      fly.innerHTML = '<span class="cine-roll"><span>' + Math.max(1, o.level - 1) + '</span><span>' + o.level + '</span></span>';
      var lb = rectOf(document.getElementById('lvlBadge'));
      var x0 = lb ? lb.left + lb.width / 2 : W() / 2, y0 = lb ? lb.top + lb.height / 2 : 24;
      var s0 = lb ? Math.max(0.2, Math.min(0.6, lb.height / gr.height)) : 0.33;
      var gx = gr.left + gr.width / 2, gy = gr.top + gr.height / 2;
      run.anim(fly, [{ transform: tr(x0 - gx, y0 - gy) + ' scale(' + s0.toFixed(3) + ')', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }], { duration: 300, delay: 200, easing: EIO, fill: 'both' });
      run.anim(fly.firstChild, [{ transform: 'translateY(0%)' }, { transform: 'translateY(-50%)' }], { duration: 250, delay: 250, easing: EB, fill: 'both' });
      // 500-800: cyan ring + 8 rays, LEVEL UP! slams
      run.at(500, function () {
        rm(fly);
        ring(gx, gy, gr.width * 0.5, gr.width * 1.9, 400, 6, 1, calm() ? rgba('#59F0FF', 0.4) : '#59F0FF', calm() ? null : 'rgba(255,255,255,.8)');
        confetti(gx, gy, 70, ['#59F0FF', '#A98BFF', '#FFFFFF', '#FFD25A']);
        sparkles(gx, gy, 10, '#CFFBFF');
      });
    }
    if (rays) run.anim(rays, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, delay: 500, easing: EO, fill: 'backwards' });
    if (ban) run.anim(ban, [{ opacity: 0, transform: 'scale(1.6) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1) rotate(-3deg)' }], { duration: 220, delay: 520, easing: EB, fill: 'backwards' });
    rest.forEach(function (n, i) { run.anim(n, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 560 + i * 60, easing: EO, fill: 'backwards' }); });
    // 800-1300: unlock icons pop in a row, sparkles in each element glow
    icons.forEach(function (n, i) {
      run.anim(n, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 260, delay: 800 + i * 100, easing: 'ease-out', fill: 'backwards' });
      run.at(880 + i * 100, function () { var q = rectOf(n); if (q) sparkles(q.left + q.width / 2, q.top + q.height / 2, 8, n.getAttribute('data-eg') || '#59F0FF'); });
    });
    if (row) run.anim(row, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 900, easing: EO, fill: 'backwards' });
    run.at(900, function () { back.classList.remove('cine-lock'); });
    return handle;
  }

  return {
    init: init, title: title, mix: mix, known: known, fizzle: fizzle, reveal: reveal, levelUp: levelUp,
    elGlow: elGlow, rgba: rgba, tt: tt
  };
})();
