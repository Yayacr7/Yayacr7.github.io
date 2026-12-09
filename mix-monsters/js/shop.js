/* =====================================================================
   MIX MONSTERS - shop.js
   Spend Goo (never real money) on hats, accessories, cauldron skins and
   habitat decorations. To add an item, add a line to MM.SHOP_ITEMS
   (hats/accessories also need a drawing in renderer.js drawHat/drawAcc).
   ===================================================================== */
window.MM = window.MM || {};

MM.SHOP_ITEMS = [
  { id: 'hat_party', kind: 'hat', name: 'Party Hat', icon: '🥳', price: 40 },
  { id: 'hat_bow', kind: 'hat', name: 'Big Bow', icon: '🎀', price: 40 },
  { id: 'hat_flower', kind: 'hat', name: 'Flower', icon: '🌼', price: 45 },
  { id: 'hat_beanie', kind: 'hat', name: 'Beanie', icon: '🧶', price: 60 },
  { id: 'hat_chef', kind: 'hat', name: 'Chef Hat', icon: '👨‍🍳', price: 70 },
  { id: 'hat_top', kind: 'hat', name: 'Top Hat', icon: '🎩', price: 80 },
  { id: 'hat_headphones', kind: 'hat', name: 'Headphones', icon: '🎧', price: 90 },
  { id: 'hat_wizard', kind: 'hat', name: 'Wizard Hat', icon: '🧙', price: 120 },
  { id: 'hat_crown', kind: 'hat', name: 'Royal Crown', icon: '👑', price: 200 },
  { id: 'acc_glasses', kind: 'acc', name: 'Round Glasses', icon: '👓', price: 50 },
  { id: 'acc_mustache', kind: 'acc', name: 'Mustache', icon: '🥸', price: 50 },
  { id: 'acc_bowtie', kind: 'acc', name: 'Bow Tie', icon: '🎀', price: 60 },
  { id: 'acc_scarf', kind: 'acc', name: 'Cozy Scarf', icon: '🧣', price: 70 },
  { id: 'acc_monocle', kind: 'acc', name: 'Monocle', icon: '🧐', price: 90 },
  { id: 'acc_starshades', kind: 'acc', name: 'Star Shades', icon: '⭐', price: 130 },
  { id: 'cauldron_classic', kind: 'cauldron', name: 'Classic Cauldron', icon: '🫕', price: 0 },
  { id: 'cauldron_slime', kind: 'cauldron', name: 'Slime Pot', icon: '🟢', price: 100 },
  { id: 'cauldron_candy', kind: 'cauldron', name: 'Candy Pot', icon: '🍭', price: 120 },
  { id: 'cauldron_ice', kind: 'cauldron', name: 'Ice Pot', icon: '🧊', price: 120 },
  { id: 'cauldron_gold', kind: 'cauldron', name: 'Golden Pot', icon: '🏅', price: 180 },
  { id: 'cauldron_galaxy', kind: 'cauldron', name: 'Galaxy Pot', icon: '🌌', price: 220 },
  { id: 'decor_flowers', kind: 'decor', name: 'Tulips', icon: '🌷', price: 30 },
  { id: 'decor_balloon', kind: 'decor', name: 'Balloon', icon: '🎈', price: 40 },
  { id: 'decor_mushroom', kind: 'decor', name: 'Mushroom', icon: '🍄', price: 40 },
  { id: 'decor_palm', kind: 'decor', name: 'Palm Tree', icon: '🌴', price: 60 },
  { id: 'decor_lamp', kind: 'decor', name: 'Lantern', icon: '🏮', price: 60 },
  { id: 'decor_crystal', kind: 'decor', name: 'Crystal', icon: '💎', price: 80 },
  { id: 'decor_rainbow', kind: 'decor', name: 'Rainbow', icon: '🌈', price: 100 },
  { id: 'decor_castle', kind: 'decor', name: 'Castle', icon: '🏰', price: 150 }
];

MM.Shop = (function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var tab = 'hat';
  var TABS = [['hat', 'Hats'], ['acc', 'Accessories'], ['cauldron', 'Cauldrons'], ['decor', 'Decorations']];

  function preview(item) {
    if (item.kind === 'hat') return MM.Render.img('candy', 96, { outfit: { hat: item.id } });
    if (item.kind === 'acc') return MM.Render.img('water', 96, { outfit: { acc: item.id } });
    return el('span', 'pic', item.icon);
  }

  function render() {
    var s = MM.state, tabs = $('shopTabs'); tabs.innerHTML = '';
    TABS.forEach(function (t) {
      var b = el('button', 'chip' + (tab === t[0] ? ' on' : ''), t[1]);
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', tab === t[0]);
      b.onclick = function () { tab = t[0]; render(); MM.Audio.play('tap'); };
      tabs.appendChild(b);
    });
    var grid = $('shopGrid'); grid.innerHTML = '';
    MM.SHOP_ITEMS.filter(function (i) { return i.kind === tab; }).forEach(function (item) {
      var owned = !!s.owned[item.id];
      var c = el('div', 'item');
      c.appendChild(preview(item));
      c.appendChild(el('span', 'nm', esc(item.name)));
      var b;
      if (item.kind === 'cauldron' && owned) {
        var using = s.cauldronSkin === item.id;
        b = el('button', 'btn small' + (using ? ' ghost' : ''), using ? 'Using ✓' : 'Use');
        b.onclick = function () { s.cauldronSkin = item.id; MM.Storage.saveSoon(s); MM.Audio.play('sparkle'); render(); };
      } else if (owned) {
        c.appendChild(el('span', 'owned', '✓ Owned'));
        c.appendChild(el('span', 'tiny', item.kind === 'decor' ? 'Place it from the Habitat.' : 'Dress up a monster from its Book card.'));
      } else {
        b = el('button', 'btn small gold', '<span class="goo-drop" aria-hidden="true" style="width:12px;height:15px"></span> ' + item.price);
        b.setAttribute('aria-label', 'Buy ' + item.name + ' for ' + item.price + ' Goo');
        if (s.goo < item.price) { b.disabled = true; c.appendChild(el('span', 'tiny', 'Need ' + (item.price - s.goo) + ' more Goo')); }
        b.onclick = function () { buy(item); };
      }
      if (b) c.appendChild(b);
      grid.appendChild(c);
    });
  }

  function buy(item) {
    var s = MM.state;
    if (s.owned[item.id] || s.goo < item.price) return;
    s.goo -= item.price;
    s.owned[item.id] = 1;
    s.stats.bought++;
    if (item.kind === 'cauldron') s.cauldronSkin = item.id;
    if (item.kind === 'decor') s.habitat.decor.push(item.id);
    MM.Audio.play('coin');
    MM.UI.updateHeader();
    MM.UI.toast('You got the ' + item.name + '!', item.icon);
    MM.Progress.checkAchievements();
    MM.Storage.save(s);
    render();
  }

  function init() { MM.UI.register('shop', { show: render }); }
  return { init: init, render: render };
})();
