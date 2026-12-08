/* =====================================================================
   MIX MONSTERS - lab.js
   The main screen: your monster shelf, two cauldron slots, drag & drop
   (mouse + touch), tap-to-add, mixing, fizzles and the big reveal.
   ===================================================================== */
window.MM = window.MM || {};

MM.Lab = (function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var slots = [null, null];
  var filter = 'all';
  var busy = false;
  var drag = null;
  var skipFn = null;

  var GOO_FOR = { common: 5, rare: 10, epic: 20, legendary: 40, secret: 50 };
  var FIZZLE_LINES = [
    'Pfft! These two just want to be friends.',
    'Fizzle! The cauldron burped.',
    'Nope! That made a sad little puff.',
    'Bloop... nothing. The goo is confused.',
    'Hmm, the cauldron shrugged.'
  ];

  /* ---------------- shelf ---------------- */
  function ownedList() {
    return MM.MONSTER_LIST.filter(function (m) { return MM.state.discovered[m.id] && (filter === 'all' || m.element === filter); });
  }
  function renderTabs() {
    var tabs = $('shelfTabs');
    tabs.innerHTML = '';
    var counts = {};
    MM.MONSTER_LIST.forEach(function (m) { if (MM.state.discovered[m.id]) counts[m.element] = (counts[m.element] || 0) + 1; });
    var total = Object.keys(MM.state.discovered).length;
    var mk = function (key, label, n) {
      var b = el('button', 'chip' + (filter === key ? ' on' : ''), label + ' <small>' + n + '</small>');
      b.setAttribute('aria-pressed', filter === key);
      b.onclick = function () { filter = key; renderShelf(); MM.Audio.play('tap'); };
      tabs.appendChild(b);
    };
    mk('all', 'All', total);
    MM.ELEMENT_ORDER.forEach(function (e) { if (counts[e]) mk(e, '<span aria-hidden="true">' + MM.ELEMENTS[e].icon + '</span> ' + MM.ELEMENTS[e].name, counts[e]); });
  }
  function renderShelf() {
    renderTabs();
    var shelf = $('shelf');
    shelf.innerHTML = '';
    ownedList().forEach(function (m) {
      var t = el('button', 'tile el-' + m.element);
      t.dataset.id = m.id;
      t.setAttribute('role', 'listitem');
      t.setAttribute('aria-label', m.name + ', ' + MM.RARITIES[m.rarity].name + ' ' + MM.ELEMENTS[m.element].name + ' monster. Press to add to the cauldron.');
      t.appendChild(MM.Render.img(m.id, 64));
      t.appendChild(el('span', 'nm', esc(m.name)));
      t.appendChild(el('span', 'rar r-' + m.rarity, MM.RARITIES[m.rarity].icon));
      if (MM.state.unseen[m.id]) t.appendChild(el('span', 'new', 'NEW'));
      shelf.appendChild(t);
    });
    updateTutorialHand();
  }

  /* ---------------- slots ---------------- */
  function renderSlots() {
    [0, 1].forEach(function (i) {
      var s = $(i ? 'slotB' : 'slotA');
      s.innerHTML = '';
      if (slots[i]) {
        s.className = 'slot filled el-' + MM.MONSTERS[slots[i]].element;
        s.appendChild(MM.Render.img(slots[i], 80));
        s.setAttribute('aria-label', (i ? 'Second' : 'First') + ' ingredient: ' + MM.MONSTERS[slots[i]].name + '. Press to take it out.');
      } else {
        s.className = 'slot';
        s.appendChild(el('span', 'slot-plus', '?'));
        s.setAttribute('aria-label', (i ? 'Second' : 'First') + ' ingredient: empty');
      }
    });
    document.querySelectorAll('.tile.picked').forEach(function (t) { t.classList.remove('picked'); });
    slots.forEach(function (id) { if (id) { var t = document.querySelector('.tile[data-id="' + id + '"]'); if (t) t.classList.add('picked'); } });
  }
  function addToSlot(id) {
    if (busy) return;
    var i = slots[0] ? (slots[1] ? -1 : 1) : 0;
    if (i < 0) { slots = [slots[1], null]; i = 1; }
    slots[i] = id;
    MM.Audio.play('drop');
    renderSlots();
    if (slots[0] && slots[1]) setTimeout(function () { mix(slots[0], slots[1]); }, 160);
    else setMsg('Now pick a second monster!');
  }
  function clearSlot(i) { if (busy || !slots[i]) return; slots[i] = null; if (!slots[0] && slots[1]) slots = [slots[1], null]; MM.Audio.play('bloop'); renderSlots(); }

  function setMsg(text, fizz) {
    var m = $('labMsg');
    m.textContent = text;
    m.classList.remove('fizz');
    if (fizz) { void m.offsetWidth; m.classList.add('fizz'); }
  }

  /* ---------------- mixing ---------------- */
  /* Where the two ingredients sit right now, so the cinema can fly them into the pot. */
  function slotRects() {
    return [0, 1].map(function (i) {
      var s = $(i ? 'slotB' : 'slotA');
      if (!s) return null;
      var r = (s.querySelector('img') || s).getBoundingClientRect();
      return r.width ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
    });
  }
  function glowOf(id) {
    var e = MM.MONSTERS[id].element;
    return MM.Cinema && MM.Cinema.elGlow ? MM.Cinema.elGlow(e) : MM.ELEMENTS[e].color;
  }
  function mix(a, b) {
    if (busy) return;
    var s = MM.state;
    s.stats.mixes++;
    MM.Progress.event('mix');
    var result = MM.mixResult(a, b);
    var nameA = MM.MONSTERS[a].name, nameB = MM.MONSTERS[b].name;
    var cine = MM.Cinema || {};
    var from = slotRects();
    if (result && s.discovered[result]) {
      // Already found: instant, so speed-mixing stays fun.
      MM.Audio.play('known');
      setMsg(nameA + ' + ' + nameB + ' = ' + MM.MONSTERS[result].name + ' (already in your book)');
      if (cine.known) cine.known({ a: a, b: b, result: result, from: from }, function () { popResult(result); });
      else {
        var c = MM.UI.centerOf($('cauldron'));
        MM.UI.sparkles(c.x, c.y - 30, 14, MM.ELEMENTS[MM.MONSTERS[result].element].color);
        MM.UI.shake(0.12);
        popResult(result);
      }
      slots = [null, null]; renderSlots();
      MM.Storage.saveSoon(s);
      return;
    }
    if (!result) { fizzle(a, b); return; }
    // NEW discovery: suspense, then reveal.
    busy = true;
    var cauldron = $('cauldron'), inPot = $('inPot');
    inPot.innerHTML = '';
    if (!cine.mix) { inPot.appendChild(MM.Render.img(a, 70)); inPot.appendChild(MM.Render.img(b, 70)); }
    slots = [null, null]; renderSlots();
    var instant = s.settings.skipMix && s.seenMixAnim;
    var dur = instant ? 0 : (s.settings.reducedMotion ? 600 : 1500);
    var glow = glowOf(result);
    cauldron.style.setProperty('--liquid', glow);
    if (cine.rgba) cauldron.style.setProperty('--liquid-glow', cine.rgba(glow, 0.55));
    if (MM.Render.shade) cauldron.style.setProperty('--bub', MM.Render.shade(glow, 45));
    cauldron.classList.add('mixing');
    // The mixing sequence (arcs, splash, vortex, light column, anticipation).
    var seq = dur && cine.mix ? cine.mix({ a: a, b: b, result: result, dur: dur, from: from }) : null;
    setMsg(s.seenMixAnim ? 'Something is happening... (tap to skip)' : 'Something is happening...');
    MM.Audio.play('rumble'); MM.Audio.play('bubble');
    var finished = false;
    var finish = function () {
      if (finished) return; finished = true; skipFn = null;
      if (seq) seq.end();
      cauldron.classList.remove('mixing'); cauldron.style.removeProperty('--liquid'); cauldron.style.removeProperty('--liquid-glow'); cauldron.style.removeProperty('--bub');
      inPot.innerHTML = '';
      s.seenMixAnim = true;
      // Anticipation: a tiny frozen wind-up (squash) before the pop,
      // only for rare finds and kept under 0.15s so it never feels like lag.
      var r = MM.MONSTERS[result].rarity;
      var windup = !s.settings.reducedMotion && (r === 'epic' || r === 'legendary' || r === 'secret');
      // The monster is saved right away; only the picture waits.
      if (windup) cauldron.classList.add('windup');
      discover(result, a, b, windup ? 140 : 0, function () {
        cauldron.classList.remove('windup');
        if (!s.settings.reducedMotion) { cauldron.classList.remove('release'); void cauldron.offsetWidth; cauldron.classList.add('release'); setTimeout(function () { cauldron.classList.remove('release'); }, 400); }
      });
      busy = false;
    };
    var timer = setTimeout(finish, dur);
    // Skippable after you have seen it once.
    if (s.seenMixAnim) skipFn = function () { clearTimeout(timer); finish(); };
  }

  function popResult(id) {
    var c = $('cauldron');
    var img = MM.Render.img(id, 90);
    img.style.cssText = 'position:absolute;left:50%;top:-10%;width:34%;height:auto;transform:translateX(-50%);animation:bounceIn .5s;pointer-events:none;z-index:3';
    c.appendChild(img);
    setTimeout(function () { img.remove(); }, 900);
  }

  function fizzle(a, b) {
    var s = MM.state;
    s.stats.fizzles++;
    var c = $('cauldron');
    // Cartoon squash (600ms) and a grey, desaturated liquid for 400ms. Funny, never alarming.
    c.classList.remove('fizzle', 'fizz-grey'); void c.offsetWidth; c.classList.add('fizzle', 'fizz-grey');
    setTimeout(function () { c.classList.remove('fizz-grey'); }, 400);
    setTimeout(function () { c.classList.remove('fizzle'); }, 650);
    if (MM.Cinema && MM.Cinema.fizzle) MM.Cinema.fizzle();
    var p = MM.UI.centerOf(c);
    MM.UI.puff(p.x, p.y - 30, 16);
    MM.UI.shake(0.25);
    MM.Audio.play('fizzle');
    slots = [null, null]; renderSlots();
    setMsg(FIZZLE_LINES[Math.floor(Math.random() * FIZZLE_LINES.length)] + ' ' + hintFor(a, b), true);
    MM.Progress.checkAchievements();
    MM.Storage.saveSoon(s);
  }

  /* A gentle hint: find an undiscovered recipe that uses one of these two,
     and describe the missing partner by its element. */
  function hintFor(a, b) {
    var s = MM.state;
    var options = [];
    MM.RECIPE_DATA.forEach(function (r) {
      if (s.discovered[r[2]]) return;
      [a, b].forEach(function (x) {
        var other = r[0] === x ? r[1] : (r[1] === x ? r[0] : null);
        if (other && s.discovered[other]) options.push({ x: x, other: other });
      });
    });
    if (!options.length) return 'Try another pair!';
    var o = options[Math.floor(Math.random() * options.length)];
    if (o.other === o.x) return 'Hmm... what if ' + MM.MONSTERS[o.x].name + ' had a twin?';
    return 'Hmm... maybe mix ' + MM.MONSTERS[o.x].name + ' with ' + MM.ELEMENTS[MM.MONSTERS[o.other].element].hint + '?';
  }

  /* ---------------- discovery + reveal ---------------- */
  function discover(id, a, b, delay, beforeReveal) {
    if (delay) MM.UI.holdToasts(delay + 200);
    var s = MM.state, m = MM.MONSTERS[id], R = MM.RARITIES[m.rarity];
    s.discovered[id] = Date.now();
    s.unseen[id] = 1;
    var goo = GOO_FOR[m.rarity];
    MM.Progress.giveGoo(goo);
    var mystery = MM.Progress.checkMystery(id);
    MM.Progress.addXP(R.xp);
    MM.Progress.event('discover', { id: id });
    MM.Storage.save(s);
    renderShelf();
    renderMystery();
    setMsg('NEW: ' + m.name + '! Keep mixing!');
    var rw = { xp: R.xp, goo: goo, mystery: mystery };
    if (delay) setTimeout(function () { if (beforeReveal) beforeReveal(); reveal(id, rw); }, delay);
    else { if (beforeReveal) beforeReveal(); reveal(id, rw); }
  }

  function reveal(id, reward) {
    var m = MM.MONSTERS[id], s = MM.state;
    var big = m.rarity === 'legendary' || m.rarity === 'secret' || m.rarity === 'epic';
    var rc = MM.RARITIES[m.rarity].color;
    var cine = !!(MM.Cinema && MM.Cinema.reveal);
    if (!cine) {
      MM.UI.flash(m.rarity === 'legendary' || m.rarity === 'secret');
      var pc = MM.UI.centerOf($('cauldron'));
      MM.UI.feedback(m.rarity === 'legendary' || m.rarity === 'secret' ? 'large' : big ? 'medium' : 'small', pc.x, pc.y - 30, rc);
    }
    MM.Audio.play(big ? 'epic' : 'discover');
    var banner = m.rarity === 'secret' ? 'SECRET MONSTER!' : m.rarity === 'legendary' ? 'LEGENDARY!' : 'NEW DISCOVERY!';
    var node = el('div', 'reveal-body');
    node.innerHTML =
      '<div class="new-banner">' + banner + '</div>' +
      '<div class="mon-wrap"><div class="burst" style="--rc:' + rc + '"></div></div>' +
      '<h2>' + esc(m.name) + '</h2>' +
      '<div class="pills">' + MM.UI.rarityPill(m.rarity) + MM.UI.elementPill(m.element) + '</div>' +
      '<p class="personality">"' + esc(m.personality) + '"</p>' +
      '<p class="fact"><b>💡 </b>' + esc(m.fact) + '</p>' +
      recipeHTML(id) +
      '<p class="tiny">+' + reward.xp + ' XP · +' + reward.goo + ' Goo' + (reward.mystery ? ' · <b>Daily Mystery solved! +40 Goo</b>' : '') + '</p>' +
      '<div class="row">' + (s.settings.readAloud ? '<button class="say-btn" data-say aria-label="Read aloud">🔊</button>' : '') +
      '<button class="btn ghost" data-card>Recipe Card</button><button class="btn" data-ok data-autofocus>Awesome!</button></div>';
    var img = MM.Render.img(id, 200, { className: 'big-mon' });
    node.querySelector('.mon-wrap').appendChild(img);
    var show = null; // the cinematic around this card (cinema.js)
    var md = MM.UI.modal({ node: node, cls: 'reveal ' + m.rarity, label: banner + ' ' + m.name, onClose: function () { if (show) show.close(); MM.UI.flushLevelUps(); } });
    node.querySelector('[data-ok]').onclick = md.close;
    node.querySelector('[data-card]').onclick = function () { shareRecipe(id); };
    var say = node.querySelector('[data-say]');
    if (say) say.onclick = function () { MM.speak(m.name + '. ' + m.personality + ' ' + m.fact); };
    if (cine) {
      // The modal exists at once (saved, readable by screen readers, testable);
      // the cinema brings its parts in on the storyboard's beats.
      show = MM.Cinema.reveal({ id: id, rarity: m.rarity, element: m.element, name: m.name, banner: banner, back: md.root, box: md.box, body: node, img: img });
      return;
    }
    setTimeout(function () {
      var c = MM.UI.centerOf(img);
      MM.UI.confetti(c.x, c.y, big ? 120 : 60, big ? [rc, '#ffd23f', '#ffffff', '#ff8ad8'] : null);
      if (big) setTimeout(function () { MM.UI.confetti(c.x, c.y, 80, [rc, '#ffffff']); MM.UI.sparkles(c.x, c.y, 24); }, 450);
    }, 200);
  }

  function recipeHTML(id) {
    var p = MM.PARENTS[id];
    if (!p) return '<p class="tiny">A starter monster. It came with your lab!</p>';
    var part = function (x) { return '<span class="ing"><img alt="" src="' + MM.Render.url(x, 54) + '">' + esc(MM.MONSTERS[x].name) + '</span>'; };
    return '<div class="recipe-line">' + part(p[0]) + '<span aria-hidden="true">+</span>' + part(p[1]) + '<span aria-hidden="true">=</span>' + part(id) + '</div>';
  }

  function shareRecipe(id) {
    var m = MM.MONSTERS[id], p = MM.PARENTS[id];
    var R = MM.RARITIES[m.rarity];
    var text = p
      ? 'MIX MONSTERS recipe card: ' + MM.MONSTERS[p[0]].name + ' + ' + MM.MONSTERS[p[1]].name + ' = ' + m.name + ' (' + R.name + ' ' + MM.ELEMENTS[m.element].name + ' ' + MM.ELEMENTS[m.element].icon + '). ' + m.fact
      : 'MIX MONSTERS: ' + m.name + ' is a starter ' + MM.ELEMENTS[m.element].name + ' monster. ' + m.fact;
    MM.UI.copyText(text, 'Recipe card copied! Paste it to a friend.');
  }

  /* ---------------- daily mystery ---------------- */
  function renderMystery() {
    var m = MM.Progress.mystery(), s = MM.state;
    var found = !!s.discovered[m.id];
    var box = $('mysImg'); box.innerHTML = '';
    box.appendChild(MM.Render.img(m.id, 44, { silhouette: !found }));
    $('mysRiddle').textContent = found ? (s.daily.mysteryDone === MM.todayStr() ? 'Solved! ' : 'Already found: ') + m.name : m.riddle;
    $('mysteryBtn').classList.toggle('solved', found);
  }
  function openMystery() {
    var m = MM.Progress.mystery(), s = MM.state, found = !!s.discovered[m.id];
    var html = '<h2>Daily Mystery Mix</h2><img class="big-mon" style="width:150px;height:150px" alt="' + (found ? esc(m.name) : 'Mystery monster') + '" src="' + MM.Render.url(m.id, 150, { silhouette: !found }) + '">' +
      '<p class="personality">"' + esc(m.riddle) + '"</p>' +
      (found ? '<p><b>' + esc(m.name) + '</b> is already in your book! Help a friend find it.</p>'
             : '<p>Mix it today for <b>+40 Goo</b>.</p>') +
      '<p class="tiny">Everyone gets the same mystery today, so you can work it out together with friends. A new one comes tomorrow.</p>' +
      '<div class="row"><button class="btn" data-ok data-autofocus>Got it!</button></div>';
    var md = MM.UI.modal({ html: html, label: 'Daily Mystery Mix' });
    md.box.querySelector('[data-ok]').onclick = md.close;
  }

  /* ---------------- tutorial hand ---------------- */
  function updateTutorialHand() {
    var hand = $('tutHand');
    var show = MM.countDiscovered(MM.state) <= 4 && MM.state.stats.mixes < 2 && MM.UI.currentScreen() === 'lab';
    hand.classList.toggle('on', show);
    if (!show) return;
    requestAnimationFrame(function () {
      var stage = $('labStage').getBoundingClientRect();
      var t = document.querySelector('.tile[data-id="fire"]'), c = $('cauldron');
      if (!t) return;
      var tr = t.getBoundingClientRect(), cr = c.getBoundingClientRect();
      hand.style.setProperty('--hx1', (tr.left - stage.left + tr.width / 2 - 16) + 'px');
      hand.style.setProperty('--hy1', (tr.top - stage.top + 10) + 'px');
      hand.style.setProperty('--hx2', (cr.left - stage.left + cr.width / 2 - 16) + 'px');
      hand.style.setProperty('--hy2', (cr.top - stage.top + cr.height * 0.25) + 'px');
    });
  }

  /* ---------------- drag & drop (pointer events: mouse, touch, pen) ---------------- */
  function dropTargetAt(x, y) {
    var n = document.elementFromPoint(x, y);
    while (n && n !== document.body) {
      if (n.id === 'cauldron' || n.id === 'slotA' || n.id === 'slotB') return n;
      if (n.classList && n.classList.contains('tile') && n.dataset.id) return n;
      n = n.parentNode;
    }
    return null;
  }
  function onDown(e) {
    var t = e.target.closest ? e.target.closest('.tile') : null;
    if (!t || busy || (e.button !== undefined && e.button > 0)) return;
    drag = { id: t.dataset.id, tile: t, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, pid: e.pointerId, type: e.pointerType, started: false, ghost: null, over: null, vx: 0 };
  }
  function startDrag(e) {
    drag.started = true;
    var g = el('div', 'drag-ghost');
    g.appendChild(MM.Render.img(drag.id, 96));
    $('dragLayer').appendChild(g);
    drag.ghost = g;
    drag.tile.classList.add('dragging-src');
    try { drag.tile.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    MM.Audio.play('pick');
    $('tutHand').classList.remove('on');
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.started) {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      // On touch, sideways swipes scroll the shelf instead of dragging.
      if (drag.type === 'touch' && Math.abs(dx) > Math.abs(dy) * 1.2) { drag = null; return; }
      startDrag(e);
    }
    e.preventDefault();
    drag.vx = drag.vx * 0.6 + (e.clientX - drag.x) * 0.4;
    var vy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    // squash & stretch based on speed
    var sp = Math.min(1, Math.sqrt(drag.vx * drag.vx + vy * vy) / 40);
    var rot = Math.max(-25, Math.min(25, drag.vx * 1.5));
    drag.ghost.style.transform = 'translate(' + drag.x + 'px,' + drag.y + 'px) rotate(' + rot + 'deg) scale(' + (1 + sp * 0.25) + ',' + (1 - sp * 0.18) + ')';
    var over = dropTargetAt(drag.x, drag.y);
    if (over === drag.tile) over = null;
    if (over !== drag.over) {
      if (drag.over) drag.over.classList.remove('drop-hover');
      if (over) over.classList.add('drop-hover');
      drag.over = over;
    }
  }
  function endDrag(e, cancelled) {
    if (!drag || (e && e.pointerId !== drag.pid)) return;
    var d = drag; drag = null;
    if (!d.started) return; // a tap: handled by click
    d.tile.classList.remove('dragging-src');
    if (d.over) d.over.classList.remove('drop-hover');
    d.ghost.remove();
    d.suppressClick = true;
    suppressNextClick = true;
    setTimeout(function () { suppressNextClick = false; }, 50);
    if (cancelled || !d.over) { MM.Audio.play('bloop'); updateTutorialHand(); return; }
    var p = MM.UI.centerOf(d.over);
    MM.UI.sparkles(p.x, p.y, 8);
    if (d.over.classList.contains('tile')) {
      // Dropped one monster onto another: mix them straight away.
      slots = [d.id, d.over.dataset.id]; renderSlots(); MM.Audio.play('drop');
      setTimeout(function () { mix(slots[0], slots[1]); }, 160);
    } else {
      addToSlot(d.id);
    }
  }
  var suppressNextClick = false;

  function init() {
    var shelf = $('shelf');
    shelf.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', function (e) { endDrag(e, false); });
    window.addEventListener('pointercancel', function (e) { endDrag(e, true); });
    // Some touch browsers still try to scroll the page vertically: block it while dragging.
    window.addEventListener('touchmove', function (e) { if (drag && drag.started) e.preventDefault(); }, { passive: false });
    shelf.addEventListener('click', function (e) {
      var t = e.target.closest('.tile');
      if (!t || suppressNextClick) return;
      addToSlot(t.dataset.id);
      t.animate && !MM.state.settings.reducedMotion && t.animate([{ transform: 'scale(0.85)' }, { transform: 'scale(1)' }], { duration: 200 });
    });
    // Mouse wheel scrolls the shelf sideways.
    shelf.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { shelf.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    $('slotA').onclick = function () { clearSlot(0); };
    $('slotB').onclick = function () { clearSlot(1); };
    $('cauldron').addEventListener('click', function () { if (skipFn) skipFn(); });
    $('labStage').addEventListener('click', function (e) { if (skipFn && e.target.id !== 'slotA' && e.target.id !== 'slotB') skipFn(); });
    $('mysteryBtn').onclick = openMystery;
    window.addEventListener('resize', function () { fitCauldron(); updateTutorialHand(); });
    MM.UI.register('lab', {
      show: function () { applySkin(); renderShelf(); renderSlots(); renderMystery(); fitCauldron(); updateTutorialHand(); },
      hide: function () { $('tutHand').classList.remove('on'); }
    });
  }
  /* Size the cauldron to the space that is really left on this screen. */
  function fitCauldron() {
    var stage = $('labStage'), c = $('cauldron');
    if (!stage.offsetParent) return;
    var sh = stage.clientHeight, sw = stage.clientWidth;
    var slotsEl = document.querySelector('.slots');
    var beside = getComputedStyle(slotsEl).position === 'absolute'; // short screens: slots sit beside the pot
    var slotW = slotsEl.querySelector('.slot').offsetWidth;
    var w = beside
      ? Math.min(320, sw - 2 * slotW - 12, (sh - 4) * 200 / 170)
      : Math.min(320, sw * 0.7, (sh - slotsEl.offsetHeight - 4) * 200 / 170);
    w = Math.max(90, w);
    c.style.width = w + 'px';
  }
  function applySkin() {
    var c = $('cauldron');
    c.className = 'cauldron ' + (MM.state.cauldronSkin || '');
  }

  return {
    init: init, renderShelf: renderShelf, mix: mix, addToSlot: addToSlot, recipeHTML: recipeHTML,
    shareRecipe: shareRecipe, reveal: reveal, isBusy: function () { return busy; }, applySkin: applySkin,
    _slots: function () { return slots; }
  };
})();
