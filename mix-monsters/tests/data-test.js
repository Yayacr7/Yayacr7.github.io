/* Data checks for MIX MONSTERS. Run: node tests/data-test.js
   Checks every monster and recipe, and simulates a player to prove
   every monster can really be reached with the level unlocks. */
global.window = global;
require('../js/monsters.js');
require('../js/recipes.js');
require('../js/progress.js');
var MM = global.MM;
var fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('FAIL: ' + msg); } }

var list = MM.MONSTER_LIST;
var BODY = 'round blob tall wide bean drop cloud square ghost star pear gem funnel cone hourglass'.split(' ');
var EYES = 'round big sleepy sparkle wink three one shades happy dot'.split(' ');
var MOUTH = 'smile grin open tongue fang cat flat beak o teeth'.split(' ');
var TOP = 'none horns ears catears bunny antenna leaf flame crown cap spikes tuft fin halo unihorn sprout ring bolt petals clock flower cherry'.split(' ');
var SIDE = 'none wings bird fins arms tentacles feet tail'.split(' ');
var PAT = 'none spots stripes stars bricks swirl dots zigzag hearts cracks scales notes'.split(' ');
var AURA = 'none glow sparkle flame snow notes bubbles zap rainbow stars steam leaves cosmic'.split(' ');

ok(list.length >= 112, 'at least 100 mixable monsters + 12 starters (have ' + list.length + ')');
var names = {}, looks = {}, facts = {}, pers = {};
list.forEach(function (m) {
  var L = m.look;
  ok(!names[m.name], 'unique name ' + m.name); names[m.name] = 1;
  ok(!looks[m.lookString], 'unique look ' + m.id + ' vs ' + looks[m.lookString]); looks[m.lookString] = m.id;
  ok(!facts[m.fact], 'unique fact ' + m.id); facts[m.fact] = 1;
  ok(!pers[m.personality], 'unique personality ' + m.id); pers[m.personality] = 1;
  ok(MM.ELEMENTS[m.element], 'element ' + m.id);
  ok(MM.RARITIES[m.rarity], 'rarity ' + m.id);
  ok(BODY.indexOf(L.body) >= 0, 'body ' + m.id + ' ' + L.body);
  ok(EYES.indexOf(L.eyes) >= 0, 'eyes ' + m.id + ' ' + L.eyes);
  ok(MOUTH.indexOf(L.mouth) >= 0, 'mouth ' + m.id + ' ' + L.mouth);
  ok(TOP.indexOf(L.top) >= 0, 'top ' + m.id + ' ' + L.top);
  ok(SIDE.indexOf(L.side) >= 0, 'side ' + m.id + ' ' + L.side);
  ok(PAT.indexOf(L.pattern) >= 0, 'pattern ' + m.id + ' ' + L.pattern);
  ok(AURA.indexOf(L.aura) >= 0, 'aura ' + m.id + ' ' + L.aura);
  ok(/^#[0-9a-f]{6}$/i.test(L.c1) && /^#[0-9a-f]{6}$/i.test(L.c2), 'colors ' + m.id);
  ok(m.fact.length < 150 && m.personality.length < 80, 'text length ' + m.id);
  ok(m.name.length <= 18, 'name fits card ' + m.id);
  if (!m.starter) ok(!!MM.PARENTS[m.id], 'has recipe ' + m.id);
  else ok(!MM.PARENTS[m.id], 'starter has no recipe ' + m.id);
  if (m.rarity === 'legendary' || m.rarity === 'secret') ok(!!m.riddle, 'riddle for ' + m.id);
});
var secrets = list.filter(function (m) { return m.rarity === 'secret'; });
ok(secrets.length === 12, '12 secrets (have ' + secrets.length + ')');
var legends = list.filter(function (m) { return m.rarity === 'legendary'; });
ok(legends.length === 10, '10 legendaries (have ' + legends.length + ')');
ok(list.length === 200, 'exactly 200 monsters (have ' + list.length + ')');
ok(list.filter(function (m) { return !m.starter; }).length >= 100, '100+ mixable monsters');

var seenKeys = {};
MM.RECIPE_DATA.forEach(function (r) {
  ok(MM.MONSTERS[r[0]] && MM.MONSTERS[r[1]] && MM.MONSTERS[r[2]], 'recipe ids exist ' + r.join(','));
  var k = MM.recipeKey(r[0], r[1]);
  ok(!seenKeys[k], 'duplicate recipe pair ' + k); seenKeys[k] = 1;
  ok(r[2] !== r[0] && r[2] !== r[1], 'recipe makes something new ' + r.join(','));
  ok(MM.mixResult(r[1], r[0]) === r[2], 'order does not matter ' + k);
});
ok(MM.RECIPE_DATA.length === list.length - 12, 'one recipe per mixable monster');
// secrets must be unusual: a self-mix or need a chain of 3+ steps
function depth(id) { var p = MM.PARENTS[id]; return p ? 1 + Math.max(depth(p[0]), depth(p[1])) : 0; }
secrets.forEach(function (m) {
  var p = MM.PARENTS[m.id];
  var selfParents = [p[0], p[1]].every(function (q) { var pp = MM.PARENTS[q]; return pp && pp[0] === pp[1]; });
  ok(p[0] === p[1] || depth(m.id) >= 3 || selfParents, 'secret is unusual ' + m.id + ' depth ' + depth(m.id));
});

/* Simulate a player: mixes every possible pair, gains XP, gets starters at
   their unlock levels. Everything must become reachable. */
var have = { fire: 1, water: 1, earth: 1, air: 1 }, xp = 0, level = 1, rounds = 0, levelAt = {};
while (rounds++ < 500) {
  var owned = Object.keys(have), found = null;
  for (var i = 0; i < owned.length && !found; i++) for (var j = i; j < owned.length && !found; j++) {
    var r = MM.mixResult(owned[i], owned[j]);
    if (r && !have[r]) found = r;
  }
  if (!found) break;
  have[found] = 1; xp += MM.RARITIES[MM.MONSTERS[found].rarity].xp;
  while (xp >= MM.xpForLevel(level + 1)) {
    level++; levelAt[level] = Object.keys(have).length;
    MM.ELEMENT_ORDER.forEach(function (el) { if (MM.ELEMENTS[el].unlock === level) have[el] = 1; });
  }
}
ok(Object.keys(have).length === list.length, 'every monster reachable by mixing only (got ' + Object.keys(have).length + '/' + list.length + ', level ' + level + ')');
console.log('Levels reached at monster counts:', JSON.stringify(levelAt), 'final level', level, 'xp', xp);
console.log((fails ? 'FAILED ' : 'PASSED ') + (checks - fails) + '/' + checks + ' data checks');
process.exit(fails ? 1 : 0);
