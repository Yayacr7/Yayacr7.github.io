/* =====================================================================
   MIX MONSTERS - book.js
   The Monster Book: every slot, silhouettes for unknown monsters,
   filters, % complete, badges, big monster cards, hints and dress-up.
   ===================================================================== */
window.MM = window.MM || {};

MM.Book = (function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var elFilter = 'all', rarFilter = 'all';

  function render() {
    var s = MM.state, total = MM.MONSTER_LIST.length, have = MM.countDiscovered(s);
    var pct = Math.floor(have / total * 100);
    $('bookFill').style.width = pct + '%';
    $('bookPct').textContent = have + '/' + total + ' · ' + pct + '%';
    var badges = $('bookBadges'); badges.innerHTML = '';
    [[25, '🥉 25%'], [50, '🥈 50%'], [75, '🥇 75%'], [100, '🏆 100%']].forEach(function (b) {
      var got = pct >= b[0];
      var d = el('span', 'badge' + (got ? ' got' : ''), b[1] + (got ? ' ✓' : ''));
      d.title = got ? 'Badge earned!' : 'Reach ' + b[0] + '% to earn this badge';
      badges.appendChild(d);
    });
    renderFilters();
    var grid = $('bookGrid'); grid.innerHTML = '';
    stopLazy();
    var list = MM.MONSTER_LIST.filter(function (m) {
      return (elFilter === 'all' || m.element === elFilter) && (rarFilter === 'all' || m.rarity === rarFilter);
    });
    if (!list.length) grid.appendChild(el('p', 'empty-note', 'No monsters here.'));
    list.forEach(function (m) {
      var known = !!s.discovered[m.id];
      var c = el('button', 'bcard ' + m.rarity + (known ? ' known' : ' unknown'));
      c.appendChild(el('span', 'num', '#' + m.num));
      c.appendChild(el('span', 'rar r-' + m.rarity, '<span aria-hidden="true">' + MM.RARITIES[m.rarity].icon + '</span>'));
      c.appendChild(lazyImg(m.id, 80, { silhouette: !known }));
      c.appendChild(el('span', '', known ? esc(m.name) : '???'));
      if (known && s.unseen[m.id]) c.appendChild(el('span', 'hinted', 'NEW!'));
      if (!known && s.hints[m.id]) c.appendChild(el('span', 'hinted', '🔍 hint'));
      c.setAttribute('aria-label', known ? m.name + ', ' + MM.RARITIES[m.rarity].name : 'Unknown ' + MM.RARITIES[m.rarity].name + ' ' + MM.ELEMENTS[m.element].name + ' monster, number ' + m.num);
      c.onclick = function () { if (known) openCard(m.id); else openUnknown(m.id); };
      grid.appendChild(c);
    });
    startLazy(grid);
  }

  /* Pictures are drawn the first time they are needed (about 2x the work of
     the old flat style), so a full Book would freeze a slow phone for
     seconds. Draw the first screen now, cards near the view as you scroll,
     and the rest a few at a time in the background. */
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var lazyObs = null, lazyTimer = null, lazyList = [];
  function lazyImg(id, size, opts) {
    var im = document.createElement('img');
    im.src = BLANK; im.width = size; im.height = size; im.draggable = false;
    im.alt = opts.silhouette ? 'Unknown monster' : MM.MONSTERS[id].name;
    im.className = 'mon-img';
    im._mm = [id, size, opts];
    return im;
  }
  function fillImg(im) {
    if (!im._mm) return;
    var a = im._mm; im._mm = null;
    im.src = MM.Render.url(a[0], a[1], a[2]);
    if (lazyObs) lazyObs.unobserve(im);
  }
  function scroller(node) {
    for (var n = node.parentElement; n && n !== document.body; n = n.parentElement) {
      var oy = getComputedStyle(n).overflowY;
      if (oy === 'auto' || oy === 'scroll') return n;
    }
    return null;
  }
  function stopLazy() {
    if (lazyObs) lazyObs.disconnect();
    lazyObs = null; clearTimeout(lazyTimer); lazyList = [];
  }
  function startLazy(grid) {
    lazyList = Array.prototype.slice.call(grid.querySelectorAll('img.mon-img'));
    var root = scroller(grid);
    // Fill what is on screen right now (one layout read), so nothing flashes blank.
    var bottom = (root ? root.getBoundingClientRect().bottom : window.innerHeight) + 40;
    lazyList.forEach(function (im) { if (im.getBoundingClientRect().top < bottom) fillImg(im); });
    if ('IntersectionObserver' in window) {
      lazyObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) fillImg(e.target); });
      }, { root: root, rootMargin: '600px 0px' });
      lazyList.forEach(function (im) { if (im._mm) lazyObs.observe(im); });
    }
    // Background fill only in idle time, so scrolling never stutters.
    var idle = window.requestIdleCallback;
    var trickle = function (deadline) {
      var left = lazyList.filter(function (im) { return im._mm; });
      if (!left.length) { stopLazy(); return; }
      var i = 0;
      do { fillImg(left[i++]); } while (i < left.length && deadline && deadline.timeRemaining() > 10);
      lazyTimer = setTimeout(function () { if (idle) idle(trickle, { timeout: 1500 }); else trickle(null); }, idle ? 0 : 120);
    };
    lazyTimer = setTimeout(function () { if (idle) idle(trickle, { timeout: 1500 }); else trickle(null); }, 300);
  }

  function renderFilters() {
    var ef = $('elFilter'); ef.innerHTML = '';
    var mk = function (box, cur, key, label, set) {
      var b = el('button', 'chip' + (cur === key ? ' on' : '') + (box.id === 'elFilter' && key !== 'all' ? ' el-' + key : ''), label);
      b.setAttribute('aria-pressed', cur === key);
      b.onclick = function () { set(key); render(); MM.Audio.play('tap'); };
      box.appendChild(b);
    };
    mk(ef, elFilter, 'all', 'All elements', function (k) { elFilter = k; });
    MM.ELEMENT_ORDER.forEach(function (e) {
      var E = MM.ELEMENTS[e];
      var n = MM.MONSTER_LIST.filter(function (m) { return m.element === e; }).length;
      var h = MM.countDiscovered(MM.state, function (m) { return m.element === e; });
      mk(ef, elFilter, e, '<span aria-hidden="true">' + E.icon + '</span> ' + E.name + ' <small>' + h + '/' + n + '</small>', function (k) { elFilter = k; });
    });
    var rf = $('rarFilter'); rf.innerHTML = '';
    mk(rf, rarFilter, 'all', 'All rarities', function (k) { rarFilter = k; });
    MM.RARITY_ORDER.forEach(function (r) {
      var R = MM.RARITIES[r];
      mk(rf, rarFilter, r, '<span class="r-' + r + '" aria-hidden="true">' + R.icon + '</span> ' + R.name, function (k) { rarFilter = k; });
    });
  }

  /* Big animated card for a discovered monster. */
  function openCard(id) {
    var s = MM.state, m = MM.MONSTERS[id];
    delete s.unseen[id];
    MM.Storage.saveSoon(s);
    MM.UI.updateBadges();
    var usedIn = MM.RECIPE_DATA.filter(function (r) { return r[0] === id || r[1] === id; });
    var usedFound = usedIn.filter(function (r) { return s.discovered[r[2]]; }).length;
    var node = el('div');
    node.innerHTML =
      '<button class="mon-tap" data-tap aria-label="Tap ' + esc(m.name) + '"></button>' +
      '<h2>' + esc(m.name) + ' <small class="tiny">#' + m.num + '</small></h2>' +
      '<div class="pills">' + MM.UI.rarityPill(m.rarity) + MM.UI.elementPill(m.element) + '</div>' +
      '<p class="personality">"' + esc(m.personality) + '"</p>' +
      '<p class="fact"><b>💡 </b>' + esc(m.fact) + '</p>' +
      MM.Lab.recipeHTML(id) +
      '<p class="tiny">Used in ' + usedIn.length + ' recipe' + (usedIn.length === 1 ? '' : 's') + (usedIn.length ? ' (you found ' + usedFound + ')' : '') + '</p>' +
      '<div class="dress" data-dress></div>' +
      '<div class="row">' + (s.settings.readAloud ? '<button class="say-btn" data-say aria-label="Read aloud">🔊</button>' : '') +
      '<button class="btn ghost" data-card>Recipe Card</button>' +
      '<button class="btn ghost" data-hab>' + (s.habitat.placed.indexOf(id) >= 0 ? 'In habitat ✓' : '🏡 To habitat') + '</button>' +
      '<button class="btn" data-ok>Close</button></div>';
    var tap = node.querySelector('[data-tap]');
    var drawBig = function () { tap.innerHTML = ''; tap.appendChild(MM.Render.img(id, 200, { className: 'big-mon' })); };
    drawBig();
    tap.onclick = function () {
      var c = MM.UI.centerOf(tap); MM.UI.hearts(c.x, c.y - 40, 6); MM.Audio.play('boing');
      var im = tap.querySelector('img');
      if (im.animate && !s.settings.reducedMotion) im.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.2,0.8)' }, { transform: 'scale(0.9,1.15) translateY(-20px)' }, { transform: 'scale(1,1)' }], { duration: 500 });
    };
    renderDress(node.querySelector('[data-dress]'), id, drawBig);
    var md = MM.UI.modal({ node: node, label: m.name, onClose: render });
    node.querySelector('[data-ok]').onclick = md.close;
    node.querySelector('[data-card]').onclick = function () { MM.Lab.shareRecipe(id); };
    var say = node.querySelector('[data-say]');
    if (say) say.onclick = function () { MM.speak(m.name + '. ' + m.personality + ' ' + m.fact); };
    var hb = node.querySelector('[data-hab]');
    hb.onclick = function () {
      if (s.habitat.placed.indexOf(id) >= 0) { MM.UI.toast(m.name + ' already lives in your habitat.', '🏡', true); return; }
      if (s.habitat.placed.length >= MM.HABITAT_SLOTS) { MM.UI.toast('Your habitat is full. Remove someone first.', '🏡', true); return; }
      MM.Habitat.place(id); hb.textContent = 'In habitat ✓';
    };
  }

  /* Hats and accessories you own, shown as chips under the card. */
  function renderDress(box, id, redraw) {
    var s = MM.state;
    var owned = MM.SHOP_ITEMS.filter(function (it) { return (it.kind === 'hat' || it.kind === 'acc') && s.owned[it.id]; });
    if (!owned.length) { box.innerHTML = '<p class="tiny">Buy hats and accessories in the Shop to dress up your monsters!</p>'; return; }
    box.innerHTML = '<b>Dress up</b>';
    var chips = el('div', 'chips');
    var o = s.outfits[id] || {};
    var mk = function (label, kind, itemId) {
      var on = (o[kind] || null) === itemId;
      var b = el('button', 'chip' + (on ? ' on' : ''), label);
      b.setAttribute('aria-pressed', on);
      b.onclick = function () {
        var cur = s.outfits[id] || {};
        cur[kind] = itemId;
        if (!cur.hat && !cur.acc) delete s.outfits[id]; else s.outfits[id] = cur;
        MM.Render.clearCache(id);
        MM.Storage.saveSoon(s);
        MM.Audio.play('sparkle');
        renderDress(box, id, redraw); redraw();
      };
      chips.appendChild(b);
    };
    if (owned.some(function (i) { return i.kind === 'hat'; })) mk('No hat', 'hat', null);
    owned.filter(function (i) { return i.kind === 'hat'; }).forEach(function (i) { mk(i.icon + ' ' + i.name, 'hat', i.id); });
    if (owned.some(function (i) { return i.kind === 'acc'; })) mk('No extra', 'acc', null);
    owned.filter(function (i) { return i.kind === 'acc'; }).forEach(function (i) { mk(i.icon + ' ' + i.name, 'acc', i.id); });
    box.appendChild(chips);
  }

  /* Card for an undiscovered monster, with the Goo hint system. */
  function openUnknown(id) {
    var s = MM.state, m = MM.MONSTERS[id], p = MM.PARENTS[id];
    var cost = MM.RARITIES[m.rarity].hintCost;
    var node = el('div');
    var draw = function () {
      var n = s.hints[id] || 0;
      var html = '<img class="big-mon" style="width:160px;height:160px" alt="Unknown monster" src="' + MM.Render.url(id, 160, { silhouette: true }) + '">' +
        '<h2>??? <small class="tiny">#' + m.num + '</small></h2>' +
        '<div class="pills">' + MM.UI.rarityPill(m.rarity) + MM.UI.elementPill(m.element) + '</div>';
      if (!p) {
        var lvl = MM.ELEMENTS[m.element].unlock;
        html += '<p>This starter monster joins your lab at <b>Lab Level ' + lvl + '</b>. Keep discovering to level up!</p>';
      } else {
        if (MM.Progress.mystery().id === id) html += '<p class="personality">Today\'s mystery: "' + esc(m.riddle) + '"</p>';
        html += '<p><b>Recipe:</b> ' + ingName(p[0], n >= 1) + ' + ' + ingName(p[1], n >= 2) + '</p>';
        if (n < 2) html += '<p class="tiny">Stuck? Spend Goo to reveal an ingredient.</p><div class="row"><button class="btn gold" data-hint' + (s.goo < cost ? ' disabled' : '') + '>🔍 Reveal one (' + cost + ' Goo)</button></div>' + (s.goo < cost ? '<p class="tiny">You need ' + (cost - s.goo) + ' more Goo. Play a mini-game!</p>' : '');
        else html += '<p class="tiny">You know the whole recipe. Go mix it!</p>';
      }
      html += '<div class="row"><button class="btn" data-ok data-autofocus>Close</button></div>';
      node.innerHTML = html;
      node.querySelector('[data-ok]').onclick = md.close;
      var hb = node.querySelector('[data-hint]');
      if (hb) hb.onclick = function () {
        if (s.goo < cost) return;
        s.goo -= cost; s.hints[id] = (s.hints[id] || 0) + 1; s.stats.hintsUsed++;
        MM.Audio.play('sparkle'); MM.UI.updateHeader(); MM.Progress.checkAchievements();
        MM.Storage.save(s); draw();
      };
    };
    function ingName(x, shown) {
      if (!shown) return '<b>???</b>';
      return '<b>' + (s.discovered[x] ? esc(MM.MONSTERS[x].name) : esc(MM.MONSTERS[x].name) + ' <small>(not found yet)</small>') + '</b>';
    }
    var md = MM.UI.modal({ node: node, label: 'Unknown monster', onClose: render });
    draw();
  }

  function init() {
    MM.UI.register('book', { show: render, hide: stopLazy });
  }

  return { init: init, render: render, openCard: openCard };
})();
