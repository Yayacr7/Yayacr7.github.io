/* =====================================================================
   MIX MONSTERS - ui.js
   Shared screen switching, header, toasts, modals and particle effects.
   ===================================================================== */
window.MM = window.MM || {};

MM.UI = (function () {
  var $ = function (id) { return document.getElementById(id); };
  var current = 'title';
  var screenHooks = {};   // name -> { show: fn, hide: fn }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function register(name, hooks) { screenHooks[name] = hooks; }

  function show(name) {
    if (!$('screen-' + name)) return;
    if (current && screenHooks[current] && screenHooks[current].hide) screenHooks[current].hide();
    var prev = current;
    current = name;
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === 'screen-' + name); });
    $('app').classList.toggle('on-title', name === 'title');
    document.querySelectorAll('#nav button').forEach(function (b) {
      var on = b.dataset.screen === name;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (screenHooks[name] && screenHooks[name].show) screenHooks[name].show(prev);
    if (MM.Scene && MM.Scene.setScreen) MM.Scene.setScreen(name, prev);
    $('screen-' + name).scrollTop = 0;
    // Keyboard and switch users: land on the new screen instead of being
    // left on a button that just disappeared.
    if (usingKeys && !modalStack.length) {
      var first = $('screen-' + name).querySelector('button:not([disabled]), [href], input, select, textarea');
      if (first) try { first.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    if (name !== 'title' && name !== 'lab') MM.Audio.play('tap');
  }
  function currentScreen() { return current; }
  var usingKeys = false;
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ' || e.key.indexOf('Arrow') === 0) usingKeys = true; }, true);
  document.addEventListener('pointerdown', function () { usingKeys = false; }, true);

  function updateHeader() {
    var s = MM.state;
    setGooDisplay(s.goo);
    $('lvlBadge').textContent = 'Lv ' + s.level;
    var lo = MM.xpForLevel(s.level), hi = MM.xpForLevel(s.level + 1);
    var pct = s.level >= MM.MAX_LEVEL ? 100 : Math.max(0, Math.min(100, (s.xp - lo) / (hi - lo) * 100));
    $('xpFill').style.width = pct + '%';
    $('xpBar').setAttribute('aria-valuenow', Math.round(pct));
    $('xpBar').title = s.level >= MM.MAX_LEVEL ? 'Max level!' : (hi - s.xp) + ' XP to level ' + (s.level + 1);
  }
  function bumpGoo() { var g = document.querySelector('.goo-box'); g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); }

  function updateBadges() {
    var s = MM.state;
    $('bookDot').hidden = !Object.keys(s.unseen).length;
    $('missionDot').hidden = !(s.missions.some(function (m) { return m.done; }) || MM.Progress.dailyWaiting());
    $('habDot').hidden = !(MM.Habitat && MM.Habitat.tankFull && MM.Habitat.tankFull());
  }

  /* ---------- toasts ----------
     Shown one at a time. Normal toasts wait until no popup is open, so a
     reveal is never covered. `now` = show at once (e.g. "Copied!"). */
  var toastQueue = [], toastBusy = false, holdUntil = 0;
  /* Keep normal toasts back for a moment (e.g. while a reveal is about to open). */
  function holdToasts(ms) { holdUntil = Math.max(holdUntil, Date.now() + ms); }
  function toast(text, icon, now) {
    toastQueue[now ? 'unshift' : 'push']({ text: (icon ? icon + ' ' : '') + text, now: !!now });
    if (toastQueue.length > 6) toastQueue.splice(1, toastQueue.length - 6);
    setTimeout(pumpToasts, now ? 0 : 60); // lets a reveal open first, so it is never covered
  }
  function pumpToasts() {
    if (toastBusy || !toastQueue.length) return;
    var next = toastQueue[0];
    if (!next.now && (modalStack.length || Date.now() < holdUntil)) { setTimeout(pumpToasts, 400); return; }
    toastQueue.shift(); toastBusy = true;
    var box = $('toasts');
    box.classList.toggle('top', modalStack.length > 0);
    var t = el('div', 'toast'); t.textContent = next.text;
    box.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { t.remove(); toastBusy = false; pumpToasts(); }, 300);
    }, toastQueue.length ? 1500 : 2300);
  }

  /* ---------- modals ---------- */
  var modalStack = [];
  /* opts: { html|node, cls, onClose, noClose } returns {root, box, close} */
  function modal(opts) {
    var back = el('div', 'modal-back ' + (opts.cls || ''));
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
    var box = el('div', 'modal');
    if (opts.label) back.setAttribute('aria-label', opts.label);
    if (opts.node) box.appendChild(opts.node); else box.innerHTML = opts.html || '';
    if (!opts.noClose) {
      var x = el('button', 'x', '✕'); x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', function () { close(); });
      box.appendChild(x);
    }
    back.appendChild(box);
    $('modalRoot').appendChild(back);
    var prevFocus = document.activeElement;
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      back.remove();
      modalStack = modalStack.filter(function (m) { return m !== api; });
      if (opts.onClose) opts.onClose();
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* ignore */ }
    }
    if (!opts.noClose) back.addEventListener('click', function (e) { if (e.target === back) close(); });
    var api = { root: back, box: box, close: close, noClose: opts.noClose };
    modalStack.push(api);
    setTimeout(function () {
      var f = box.querySelector('[data-autofocus]') || box.querySelector('button, [href], input');
      if (f) f.focus();
    }, 30);
    return api;
  }
  function closeTopModal() { var m = modalStack[modalStack.length - 1]; if (m && !m.noClose) m.close(); }
  function anyModal() { return modalStack.length > 0; }
  // Keyboard: Escape closes, Tab stays inside the dialog.
  document.addEventListener('keydown', function (e) {
    if (!modalStack.length) return;
    if (e.key === 'Escape') { closeTopModal(); return; }
    if (e.key === 'Tab') {
      var box = modalStack[modalStack.length - 1].box;
      var f = Array.prototype.filter.call(box.querySelectorAll('button, [href], input, select, textarea'), function (n) { return !n.disabled && n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* Simple yes/no confirm modal. */
  function confirmBox(title, text, yesLabel, onYes) {
    var m = modal({ html: '<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="row"><button class="btn ghost" data-no data-autofocus>No, keep it</button><button class="btn danger" data-yes>' + esc(yesLabel) + '</button></div>' });
    m.box.querySelector('[data-no]').onclick = m.close;
    m.box.querySelector('[data-yes]').onclick = function () { m.close(); onYes(); };
  }

  /* ---------- level-up queue (shown after the current reveal) ---------- */
  var levelQueue = [];
  function queueLevelUp(level, elements, themes) { levelQueue.push({ level: level, elements: elements, themes: themes }); }
  function flushLevelUps(done) {
    if (!levelQueue.length) { if (done) done(); return; }
    var L = levelQueue.shift();
    MM.Audio.play('levelup');
    var cine = !!(MM.Cinema && MM.Cinema.levelUp);
    if (!cine) confetti(window.innerWidth / 2, window.innerHeight / 3, 70);
    var glow = function (c) { return MM.Render && MM.Render.shade ? MM.Render.shade(c, 25) : c; };
    var word = 'LEVEL UP!';
    var html = '<div class="pot-mini cine-gem-slot" aria-hidden="true"><span class="cine-lvrays"><i></i></span><span class="cine-gem">' + L.level + '</span></div>' +
      '<div class="cine-lvl-wrap" aria-hidden="true"><span class="cine-tt banner levelup"><span class="g">' + word + '</span><span class="d">' + word + '</span><span class="f">' + word + '</span></span></div>' +
      '<h2>Level ' + L.level + '!</h2><p>Your lab grew. +20 Goo</p>';
    var icons = L.elements.map(function (eid) { var g = glow(MM.ELEMENTS[eid].color); return '<span class="cine-unlock" style="--eg:' + g + '" data-eg="' + g + '">' + MM.ELEMENTS[eid].icon + '</span>'; })
      .concat(L.themes.map(function (t) { return '<span class="cine-unlock" style="--eg:#FFD25A" data-eg="#FFD25A">' + (MM.THEMES[t].icon || '🏞️') + '</span>'; }));
    if (icons.length) html += '<div class="cine-unlocks" aria-hidden="true">' + icons.join('') + '</div>';
    L.elements.forEach(function (eid) {
      var E = MM.ELEMENTS[eid];
      html += '<p><b>New element: ' + E.icon + ' ' + E.name + '!</b><br>' + esc(MM.MONSTERS[eid].name) + ' joined your lab. Try mixing it with everything!</p>' +
        '<img class="big-mon" style="width:120px;height:120px" alt="' + esc(MM.MONSTERS[eid].name) + '" src="' + MM.Render.url(eid, 120) + '">';
    });
    L.themes.forEach(function (t) { html += '<p>New habitat theme: <b>' + MM.THEMES[t].name + '</b></p>'; });
    html += '<div class="row"><button class="btn" data-ok data-autofocus>Yay!</button></div>';
    var show = null; // the level-up cinematic (cinema.js)
    var m = modal({ html: html, cls: 'levelup', onClose: function () { if (show) show.close(); if (MM.Lab) MM.Lab.renderShelf(); flushLevelUps(done); } });
    m.box.querySelector('[data-ok]').onclick = m.close;
    if (cine) show = MM.Cinema.levelUp({ back: m.root, box: m.box, level: L.level });
  }

  /* ---------- particles (one canvas, runs only while needed) ----------
     Kinds: c confetti, h heart, s sparkle, p puff, d droplet,
     o orbiting sparkle (cx, cy, ang, rad, va, vr, sy), r expanding ring
     (r0 -> r1 eased out, w0 -> w1 line width, c outer color, c2 core). */
  var fx = null, fctx = null, parts = [], running = false;
  function fxInit() {
    fx = $('fx'); fctx = fx.getContext('2d');
    var resize = function () { var d = Math.min(2, window.devicePixelRatio || 1); fx.width = window.innerWidth * d; fx.height = window.innerHeight * d; fctx.setTransform(d, 0, 0, d, 0, 0); };
    resize(); window.addEventListener('resize', resize);
  }
  function reduced() { return MM.state && MM.state.settings.reducedMotion; }
  function addParts(list) {
    if (reduced()) list = list.slice(0, Math.ceil(list.length / 6));
    else if (MM.state && MM.state.settings.fancy === false) list = list.slice(0, Math.ceil(list.length / 3)); // Fancy off: particles / 3
    parts = parts.concat(list);
    if (parts.length > 400) parts = parts.slice(parts.length - 400);
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  var COLORS = ['#ff6b6b', '#ffd23f', '#5fd34a', '#4aa8ff', '#b46cff', '#ff8ad8', '#ffffff'];
  function confetti(x, y, n, colors) {
    var list = [];
    for (var i = 0; i < (n || 60); i++) {
      var a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
      list.push({ k: 'c', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, g: 0.25, life: 70 + Math.random() * 40, s: 5 + Math.random() * 6, rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15, c: (colors || COLORS)[i % (colors || COLORS).length] });
    }
    addParts(list);
  }
  function hearts(x, y, n) {
    var list = [];
    for (var i = 0; i < (n || 5); i++) list.push({ k: 'h', x: x + (Math.random() * 40 - 20), y: y, vx: Math.random() * 1.6 - 0.8, vy: -1.5 - Math.random() * 1.5, g: -0.01, life: 60 + Math.random() * 30, s: 10 + Math.random() * 8, c: Math.random() < 0.5 ? '#ff4fa3' : '#ff8ad8' });
    addParts(list);
  }
  function sparkles(x, y, n, color) {
    var list = [];
    for (var i = 0; i < (n || 12); i++) { var a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 3; list.push({ k: 's', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0, life: 30 + Math.random() * 20, s: 4 + Math.random() * 5, c: color || '#fff6a8' }); }
    addParts(list);
  }
  function puff(x, y, n) {
    var list = [];
    for (var i = 0; i < (n || 14); i++) { var a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2.5; list.push({ k: 'p', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, g: -0.02, life: 40 + Math.random() * 20, s: 10 + Math.random() * 14, c: 'rgba(140,140,150,0.6)' }); }
    addParts(list);
  }
  function star(p) {
    fctx.beginPath(); fctx.moveTo(p.x, p.y - p.s); fctx.lineTo(p.x + p.s * 0.3, p.y); fctx.lineTo(p.x, p.y + p.s); fctx.lineTo(p.x - p.s * 0.3, p.y); fctx.closePath(); fctx.fill();
    fctx.beginPath(); fctx.moveTo(p.x - p.s, p.y); fctx.lineTo(p.x, p.y + p.s * 0.3); fctx.lineTo(p.x + p.s, p.y); fctx.lineTo(p.x, p.y - p.s * 0.3); fctx.closePath(); fctx.fill();
  }
  function tick() {
    fctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    parts = parts.filter(function (p) { return p.life > 0; });
    parts.forEach(function (p) {
      p.life--;
      if (p.k === 'r') {
        var q = 1 - p.life / p.max, e = 1 - Math.pow(1 - q, 3), r = p.r0 + (p.r1 - p.r0) * e;
        fctx.globalAlpha = Math.max(0, 1 - q);
        fctx.lineWidth = Math.max(0.5, p.w0 + (p.w1 - p.w0) * q);
        fctx.strokeStyle = p.c;
        fctx.beginPath(); fctx.ellipse(p.x, p.y, r, r * (p.sy || 1), 0, 0, Math.PI * 2); fctx.stroke();
        if (p.c2) { fctx.lineWidth *= 0.4; fctx.strokeStyle = p.c2; fctx.stroke(); }
        return;
      }
      if (p.k === 'o') { p.ang += p.va; p.rad = Math.max(0, p.rad + p.vr); p.x = p.cx + Math.cos(p.ang) * p.rad; p.y = p.cy + Math.sin(p.ang) * p.rad * (p.sy || 1); }
      else { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99; }
      var a = Math.min(1, p.life / 20);
      fctx.globalAlpha = a; fctx.fillStyle = p.c;
      if (p.k === 'c') { p.rot += p.vr; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }
      else if (p.k === 'h') { fctx.font = p.s + 'px sans-serif'; fctx.fillText('♥', p.x, p.y); }
      else if (p.k === 's' || p.k === 'o') star(p);
      else if (p.k === 'd') { fctx.beginPath(); fctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); fctx.fill(); }
      else { p.s += 0.4; fctx.beginPath(); fctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); fctx.fill(); }
    });
    fctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(tick); else { running = false; fctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }
  /* Flashes: never more than 3 a second (WCAG 2.3.1). "Gentle flashes"
     swaps the bright white flash for a soft colored tint. */
  var flashTimes = [];
  function flash(gold) {
    if (reduced()) return;
    var now = Date.now();
    flashTimes = flashTimes.filter(function (t) { return now - t < 1000; });
    if (flashTimes.length >= 3) return;
    flashTimes.push(now);
    var calm = MM.state && MM.state.settings.calmFlash;
    var f = $('flash'); f.className = ''; void f.offsetWidth;
    f.className = 'go' + (gold ? ' gold' : '') + (calm ? ' calm' : '');
  }

  /* ---------- screen shake from decaying "trauma" ----------
     Hits add trauma (0..1); shake = trauma squared, so small events barely
     move and big ones punch. Smooth summed sines, never random buzz. It
     moves only the picture of the screen (#main), never game logic, and
     always returns exactly to rest. Strength comes from Settings. */
  var trauma = 0, shakeT = 0, shaking = false, lastShake = 0;
  function shake(amount) {
    var st = MM.state && MM.state.settings;
    if (!st || st.reducedMotion || !st.shake) return;
    if ($('app').classList.contains('in-game')) return; // the game stage is fixed inside #main: never move it
    trauma = Math.min(1, trauma + amount);
    if (!shaking) { shaking = true; lastShake = performance.now(); requestAnimationFrame(shakeFrame); }
  }
  function shakeFrame(now) {
    var dt = Math.min(0.05, (now - lastShake) / 1000); lastShake = now;
    trauma = Math.max(0, trauma - 1.6 * dt);
    var st = MM.state.settings, k = trauma * trauma * (st.shake / 100);
    shakeT += dt * 30;
    var main = $('main');
    if (trauma <= 0 || k <= 0) { main.style.transform = ''; shaking = false; trauma = 0; return; }
    main.style.transform = 'translate(' + (12 * k * Math.sin(shakeT * 1.7)).toFixed(2) + 'px,' + (8 * k * Math.sin(shakeT * 2.3)).toFixed(2) + 'px) rotate(' + (1.5 * k * Math.sin(shakeT * 1.1)).toFixed(3) + 'deg)';
    requestAnimationFrame(shakeFrame);
  }

  /* One call fires a whole feedback bundle so every event stays in
     proportion: small (tap, coin), medium (discovery), large (legendary). */
  var TIERS = { small: { trauma: 0.2, parts: 4 }, medium: { trauma: 0.45, parts: 12 }, large: { trauma: 0.9, parts: 30 } };
  function feedback(tier, x, y, color) {
    var T = TIERS[tier] || TIERS.small;
    shake(T.trauma);
    if (x != null) sparkles(x, y, T.parts, color);
  }

  /* ---------- Goo counter that counts up, with a +N pop ---------- */
  var shownGoo = null, gooAnim = null;
  function setGooDisplay(target) {
    var box = $('gooCount');
    if (shownGoo === null || target < shownGoo || reduced()) { shownGoo = target; box.textContent = target; return; }
    var diff = target - shownGoo;
    if (diff === 0) return;
    var pop = el('span', 'goo-pop', '+' + diff);
    pop.setAttribute('aria-hidden', 'true');
    document.querySelector('.goo-box').appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1000);
    var from = shownGoo, t0 = performance.now(), dur = Math.min(900, 300 + diff * 15);
    shownGoo = target;
    if (gooAnim) cancelAnimationFrame(gooAnim);
    var step = function (now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); // ease-out
      box.textContent = Math.round(from + (target - from) * e);
      if (p < 1) gooAnim = requestAnimationFrame(step); else { box.textContent = target; gooAnim = null; }
    };
    gooAnim = requestAnimationFrame(step);
  }
  function centerOf(node) { var r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* Helpers for pills */
  function rarityPill(r) { var R = MM.RARITIES[r]; return '<span class="rar-pill ' + r + '"><span aria-hidden="true">' + R.icon + '</span> ' + R.name + '</span>'; }
  function elementPill(e) { var E = MM.ELEMENTS[e]; return '<span class="el-pill"><span aria-hidden="true">' + E.icon + '</span> ' + E.name + '</span>'; }

  /* Copy text to clipboard with a fallback for older browsers. */
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      if (ok) toast(okMsg || 'Copied!', '📋', true); else showCopyBox(text);
    }
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(okMsg || 'Copied!', '📋', true); }, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }
  function showCopyBox(text) {
    var m = modal({ html: '<h2>Copy this</h2><p>Select the text and copy it:</p><textarea style="width:100%;height:110px;font:inherit;border-radius:12px;padding:8px" readonly></textarea>' });
    var ta = m.box.querySelector('textarea'); ta.value = text; ta.focus(); ta.select();
  }

  return {
    $: $, el: el, esc: esc, register: register, show: show, currentScreen: currentScreen,
    updateHeader: updateHeader, bumpGoo: bumpGoo, holdToasts: holdToasts, updateBadges: updateBadges, toast: toast,
    modal: modal, confirmBox: confirmBox, anyModal: anyModal, closeTopModal: closeTopModal,
    queueLevelUp: queueLevelUp, flushLevelUps: flushLevelUps,
    fxInit: fxInit, particles: addParts, confetti: confetti, hearts: hearts, sparkles: sparkles, puff: puff, flash: flash, centerOf: centerOf, shake: shake, feedback: feedback,
    rarityPill: rarityPill, elementPill: elementPill, copyText: copyText
  };
})();
