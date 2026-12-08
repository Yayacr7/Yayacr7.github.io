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
    $('screen-' + name).scrollTop = 0;
    if (name !== 'title' && name !== 'lab') MM.Audio.play('tap');
  }
  function currentScreen() { return current; }

  function updateHeader() {
    var s = MM.state;
    $('gooCount').textContent = s.goo;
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
  var toastQueue = [], toastBusy = false;
  function toast(text, icon, now) {
    toastQueue[now ? 'unshift' : 'push']({ text: (icon ? icon + ' ' : '') + text, now: !!now });
    if (toastQueue.length > 6) toastQueue.splice(1, toastQueue.length - 6);
    setTimeout(pumpToasts, now ? 0 : 60); // lets a reveal open first, so it is never covered
  }
  function pumpToasts() {
    if (toastBusy || !toastQueue.length) return;
    var next = toastQueue[0];
    if (!next.now && modalStack.length) { setTimeout(pumpToasts, 400); return; }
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
      var f = Array.prototype.filter.call(box.querySelectorAll('button, [href], input, select'), function (n) { return !n.disabled && n.offsetParent !== null; });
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
    confetti(window.innerWidth / 2, window.innerHeight / 3, 70);
    var html = '<div class="pot-mini" aria-hidden="true">⭐</div><h2>Level ' + L.level + '!</h2><p>Your lab grew. +20 Goo</p>';
    L.elements.forEach(function (eid) {
      var E = MM.ELEMENTS[eid];
      html += '<p><b>New element: ' + E.icon + ' ' + E.name + '!</b><br>' + esc(MM.MONSTERS[eid].name) + ' joined your lab. Try mixing it with everything!</p>' +
        '<img class="big-mon" style="width:120px;height:120px" alt="' + esc(MM.MONSTERS[eid].name) + '" src="' + MM.Render.url(eid, 120) + '">';
    });
    L.themes.forEach(function (t) { html += '<p>New habitat theme: <b>' + MM.THEMES[t].name + '</b></p>'; });
    html += '<div class="row"><button class="btn" data-ok data-autofocus>Yay!</button></div>';
    var m = modal({ html: html, onClose: function () { if (MM.Lab) MM.Lab.renderShelf(); flushLevelUps(done); } });
    m.box.querySelector('[data-ok]').onclick = m.close;
  }

  /* ---------- particles (one canvas, runs only while needed) ---------- */
  var fx = null, fctx = null, parts = [], running = false;
  function fxInit() {
    fx = $('fx'); fctx = fx.getContext('2d');
    var resize = function () { var d = Math.min(2, window.devicePixelRatio || 1); fx.width = window.innerWidth * d; fx.height = window.innerHeight * d; fctx.setTransform(d, 0, 0, d, 0, 0); };
    resize(); window.addEventListener('resize', resize);
  }
  function reduced() { return MM.state && MM.state.settings.reducedMotion; }
  function addParts(list) {
    if (reduced()) list = list.slice(0, Math.ceil(list.length / 6));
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
  function tick() {
    fctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    parts = parts.filter(function (p) { return p.life > 0; });
    parts.forEach(function (p) {
      p.life--; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99;
      var a = Math.min(1, p.life / 20);
      fctx.globalAlpha = a; fctx.fillStyle = p.c;
      if (p.k === 'c') { p.rot += p.vr; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }
      else if (p.k === 'h') { fctx.font = p.s + 'px sans-serif'; fctx.fillText('♥', p.x, p.y); }
      else if (p.k === 's') { fctx.beginPath(); fctx.moveTo(p.x, p.y - p.s); fctx.lineTo(p.x + p.s * 0.3, p.y); fctx.lineTo(p.x, p.y + p.s); fctx.lineTo(p.x - p.s * 0.3, p.y); fctx.closePath(); fctx.fill(); fctx.beginPath(); fctx.moveTo(p.x - p.s, p.y); fctx.lineTo(p.x, p.y + p.s * 0.3); fctx.lineTo(p.x + p.s, p.y); fctx.lineTo(p.x, p.y - p.s * 0.3); fctx.closePath(); fctx.fill(); }
      else { p.s += 0.4; fctx.beginPath(); fctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); fctx.fill(); }
    });
    fctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(tick); else { running = false; fctx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }
  function flash(gold) {
    if (reduced()) return;
    var f = $('flash'); f.className = gold ? 'gold' : ''; void f.offsetWidth; f.className = 'go' + (gold ? ' gold' : '');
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
    updateHeader: updateHeader, bumpGoo: bumpGoo, updateBadges: updateBadges, toast: toast,
    modal: modal, confirmBox: confirmBox, anyModal: anyModal, closeTopModal: closeTopModal,
    queueLevelUp: queueLevelUp, flushLevelUps: flushLevelUps,
    fxInit: fxInit, confetti: confetti, hearts: hearts, sparkles: sparkles, puff: puff, flash: flash, centerOf: centerOf,
    rarityPill: rarityPill, elementPill: elementPill, copyText: copyText
  };
})();
