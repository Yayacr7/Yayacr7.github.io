// Where every piece of New York stands. Each piece: [name, x, y, z, yaw in degrees, scale x, y, z]. Centimetres; X forward, Y right, Z up.
import { pad, END } from './ride.js';
const hash = (a, b = 0) => { let h = Math.imul(a + 911, 374761393) ^ Math.imul(b + 77, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const deg = 180 / Math.PI, HIGH = { BlockPizza: 1830, BlockDeli: 1530, BlockStone: 2430, BlockWalkup: 2130 }, BLOCKS = Object.keys(HIGH);
const BIG = { subway: ['PadTrain'], street: ['PadTaxi', 'PadBus', 'PadTruck', 'PadTaxi'], roof: ['PadRoofR', 'PadRoofB', 'PadRoofS'] }, SMALL = { subway: ['PadCrates', 'PadDumpster', 'PadCrates'], street: ['PadDumpster', 'PadCrates', 'PadDumpster'], roof: ['PadBulkhead'] };
export const STEP = { subway: 1200, street: 960, bridge: 4800 };
/** What pad i looks like. */
export function skin(theme, i) {
  if (theme === 'bridge') theme = 'street'; // stopped traffic, up on the bridge
  const p = pad(i), set = (p.small ? SMALL : BIG)[theme === 'home' ? 'roof' : theme], name = set[p.small ? (i % 8 + 1) % set.length : i % set.length], roof = theme === 'roof' || theme === 'home';
  return [name, p.x, p.y, p.top, p.yaw * deg, p.len / (p.small ? 300 : 560), p.wide / (p.small ? 340 : 420), roof ? 1 : (300 + p.top) / 300];
}
/** The scenery of cell i: a stretch of tunnel, a stretch of street, or the buildings beside pad i. */
export function cell(theme, i, bare = false) {
  const o = [], add = (n, x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx) => o.push([n, x, y, z, yaw, sx, sy, sz]), h = k => hash(i, k);
  if (theme === 'subway') {
    const x = i * 1200; add('Station', x, 0, 0); if (bare) return o;
    add('Bench', x + 300, 690, -120, 180); add('Bench', x - 300, -690, -120, 0);
    if (h(1) < .7) add('TrashCan', x + 20, 700, -120, h(2) * 360); if (h(3) < .6) add('TrashCan', x - 60, -700, -120, h(4) * 360);
    if (h(5) < .5) { add('TrashBag', x + 100, 695, -120, h(6) * 360); add('TrashBag', x + 165, 710, -120, h(7) * 360, .8); } if (h(8) < .45) { add('Crate', x + 80, -670, -120, h(9) * 40); add('Crate', x + 85, -672, 0, h(10) * 60, .8); } if (h(11) < .5) add('PizzaBox', x + 560, 520, -120, h(12) * 90, .7);
    return o;
  }
  if (theme === 'bridge') { const x = i * 4800; add('Span', x, 0, -300); for (let k = 0; k < 8; k++) add('Lamp', x - 2100 + k * 600, k % 2 ? 540 : -540, -300, k % 2 ? 180 : 0); return o; }
  if (theme === 'street') {
    const x = i * 960; if (i % 2 === 0) add('Street', x + 480, 0, -300, 0, 1.2, 1, 1);
    const l = Math.floor(h(1) * 4), r = (Math.floor(h(2) * 3) + 1 + l) % 4; add(BLOCKS[l], x, -1180, -284, 0); add(BLOCKS[i === -4 ? 0 : r], x, 1180, -284, 180); if (bare) return o;
    add('Lamp', x + 330, -600, -284, 0); add('Lamp', x - 150, 600, -284, 180);
    if (((i % 4) + 4) % 4 === 1) { add('TrafficLight', x + 440, 600, -284, 0); add('TrafficLight', x + 440, -600, -284, 0); }
    if (h(3) < .5) add('Hydrant', x + 120, 620, -284); if (h(4) < .4) add('Hydrant', x - 200, -625, -284); if (h(5) < .6) add('TrashCan', x + 210, -640, -284, h(6) * 360); if (h(7) < .5) { add('TrashBag', x - 330, 660, -284, h(8) * 360, 1.2); add('TrashBag', x - 250, 640, -284, h(9) * 360); } if (h(10) < .35) add('SubwaySign', x + 60, 640, -284); if (h(11) < .4) add('Bench', x - 80, -680, -284, 0); if (h(12) < .4) add('Crate', x + 20, 680, -284, h(13) * 50);
    return o;
  }
  if (i === -1) { for (const [n, x, y, t] of [['BlockWalkup', -6350, 1350, -260], ['BlockStone', -5150, 1500, -330], ['BlockDeli', -3950, 1300, -200], ['BlockPizza', -6100, -1650, -420], ['BlockWalkup', -4700, -1700, -380]]) add(n, x, y, t - HIGH[n], y > 0 ? 180 : 0); for (const x of [-6700, -5200, -3700]) add('Street', x, 0, -1790, 0, 1, 3.4, 1); return o; }
  if (i < 0 || i > END + 5) return o; const p = pad(Math.min(i, END)), extra = Math.max(0, i - END) * 900, c = Math.cos(p.yaw), s = Math.sin(p.yaw), px = p.x + c * extra, py = p.y + s * extra; // rooftops
  if (i % 3 === 0) add('Street', px, py, -1790, p.yaw * deg, 1.9, 3.2, 1);
  if (i % 2 === 0) for (const side of [-1, 1]) {
    const n = BLOCKS[Math.floor(h(side + 20) * 4)], away = 1050 + h(side + 30) * 260, x = px - s * side * away, y = py + c * side * away, top = -420 + h(side + 40) * 520, z = Math.min(-1700, top - HIGH[n]);
    let clear = true; for (let j = Math.max(0, i - 6); j <= Math.min(END, i + 7); j++) { const q = pad(j); if (Math.hypot(q.x - x, q.y - y) < 830) clear = false; } if (!clear) continue;
    add(n, x, y, z, p.yaw * deg + (side > 0 ? 180 : 0)); const roof = z + HIGH[n];
    if (n === 'BlockStone' || n === 'BlockDeli') { if (h(side + 50) < .5) add('Billboard', x - s * -side * 60, y + c * -side * 60, roof, p.yaw * deg + (side > 0 ? 180 : 0), 1.1); else add('WaterTower', x + c * 180, y + s * 180, roof, 0, 1.1); } add('Vent', x - c * 250, y - s * 250, roof, h(side + 60) * 90, 1.2); if (h(side + 70) < .6) add('Chimney', x + c * 330, y + s * 330, roof, p.yaw * deg);
  }
  return o;
}
/** Somebody standing beside the course to cheer: [who, x, y, z, yaw] or nothing. */
export function fan(theme, i) {
  if (i < 1) return null; const p = pad(i), side = i % 4 < 2 ? 1 : -1, k = Math.floor(i / 2), who = ['bram', 'sal', 'pip', 'nonna'][k % 4]; if (i % 2 || i > END) return null;
  if (theme === 'subway') return [who, p.x + 60, side * (who === 'sal' ? 470 : 430), -120, side > 0 ? -115 : 115];
  if (theme === 'bridge') return [who, p.x + 40, side * 610, -294, side > 0 ? -120 : 120];
  if (theme === 'street') return [who, p.x + 40, side * 625, -284, side > 0 ? -120 : 120];
  return null;
}
/** The far skyline. It travels along with him, so it is always on the horizon. */
export function skyline(theme) {
  const o = [], over = theme === 'bridge', ground = theme === 'street' ? -300 : over ? -2650 : -1790, N = ['TowerSlab', 'TowerDeco', 'TowerGlass', 'TowerStep', 'TowerGlass', 'TowerDeco', 'TowerSlab'];
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + hash(i, 1) * .1, r = 8200 + hash(i, 2) * 6000, n = N[Math.floor(hash(i, 3) * 7)]; if (over ? Math.abs(Math.sin(a)) > .8 : Math.abs(a - Math.PI * 2 * .13) < .22) continue; // water on both sides of the bridge
    o.push([n, Math.cos(a) * r, Math.sin(a) * r, ground - hash(i, 4) * 900, Math.floor(hash(i, 5) * 4) * 90 + 12, .8 + hash(i, 6) * .5, .8 + hash(i, 6) * .5, .75 + hash(i, 7) * .65]); }
  if (over) { o.push(['Water', 0, 0, ground + 40, 0, 1, 1, 1]); return o; }
  o.push(['Bridge', 8600, 7600, ground, 128, 1.3, 1.3, 1.3]); return o;
}
