// Chapter 1: The Red River. Everything here is data; sim.js holds the rules.
export const STRETCHES = [
  { s: 0, name: 'The Current', speed: 15, beat: 1.05 },
  { s: 380, name: 'First Breath', speed: 17, beat: 1.0 },
  { s: 1040, name: 'Rush Hour', speed: 19, beat: .92 },
  { s: 1760, name: 'The Gates', speed: 20, beat: .86 },
  { s: 2420, name: 'Single File', speed: 15, beat: .92 },
];
export const LENGTH = 2960, FINISH = 2900, SLIPPERY_AT = 1305;
export const RADIUS = [[0, 7], [360, 7.4], [980, 6.8], [1080, 6.2], [1240, 7], [1420, 7.6], [1560, 6], [1740, 6.8], [2050, 7.2], [2380, 6.2], [2500, 3.5], [2580, 2.9], [2860, 2.9], [2930, 5.5]];
export const NAMES = ['Odette', 'Marlow', 'Tuck', 'Bibi', 'Hazel', 'Juno', 'Percy', 'Wren', 'Otis', 'Mabel', 'Fig', 'Lark', 'Cosmo', 'Nell', 'Rufus', 'Ivy', 'Pim', 'Dahlia', 'Hugo', 'Tansy', 'Bram', 'Elsie', 'Moss', 'Clover'];
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function buildLevel(path, seed = 7) {
  const R = rng(seed), E = []; let id = 0; const add = (type, s, o) => E.push({ id: id++, type, s, ...o });
  const polar = (a, r) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  // oxygen: strings and rings you can fly through, always inside the safe part of the vessel
  const string = (s, n, a, da, k, gap = 4.2) => { for (let i = 0; i < n; i++) { const q = s + i * gap; add('o2', q, polar(a + da * i, path.radius(q) * k)); } };
  const ring = (s, n, k) => { for (let i = 0; i < n; i++) add('o2', s, polar(i / n * 6.283, path.radius(s) * k)); };
  string(405, 5, .6, .22, .4); string(470, 5, 2.6, -.2, .5); ring(560, 6, .4); string(640, 6, 3.6, .3, .5); string(735, 5, 5.2, -.25, .55); ring(830, 6, .5); string(905, 6, 1.4, .35, .5);
  string(1085, 6, 4.4, .3, .45); string(1190, 5, .4, .3, .5); ring(1285, 7, .4);
  string(1445, 5, 2.2, .3, .5); string(1500, 6, 5, -.3, .42); string(1640, 6, 1.2, .3, .5); ring(1715, 6, .4);
  string(1800, 5, 3, .3, .5); string(1905, 6, .5, -.3, .5); string(2010, 5, 4.2, .3, .5); ring(2120, 6, .5); string(2230, 6, 1.8, .3, .5); string(2330, 6, 5.4, .2, .5);
  string(2440, 5, 1, .4, .35); for (let s = 2540; s < 2860; s += 62) string(s, 4, R() * 6.28, .5, .3, 3.6);
  // hungry cells in the wall
  let k = 0; const feed = (s, a) => add('cell', s, { a, name: NAMES[k++ % NAMES.length] });
  for (const [s, a] of [[520, 3.6], [610, .2], [700, 2.4], [800, 5.0], [880, .9], [975, 3.3], [1150, 1.6], [1255, 4.5], [1545, .3], [1590, 2.9], [1690, 5.3], [1865, 1.2], [1970, 3.8], [2090, .4], [2190, 2.6], [2300, 4.9]]) feed(s, a);
  for (let i = 0; i < 6; i++) feed(2560 + i * 52, i * 2.4 + .6);
  // trouble
  for (const [s, a, z] of [[1120, 4.7, 1], [1165, 1.2, 1.05], [1225, 3.0, 1.1], [1480, 5.6, 1.1], [1535, 3.0, 1.1], [1560, 3.9, 1.15], [1625, 2.2, 1], [1670, 5.0, 1.2], [1780, 1.5, 1], [2065, 4.2, 1.1], [2280, .9, 1.2], [2365, 3.4, 1.1]]) add('plaque', s, { a, size: z });
  for (const s of [1840, 1950, 2150, 2255]) add('valve', s, {});
  for (const [s, a] of [[1450, 5.6], [1725, .4], [2115, 5.2]]) add('white', s, { a, v: 6 });
  for (const [s, a] of [[1890, 1], [1930, 3.4], [2000, 5.2], [2045, 2.0], [2105, .2], [2205, 4.0], [2240, 1.6], [2325, 5.6], [2350, 2.8]]) add('germ', s, { a, ph: R() * 6.28 });
  return E.sort((p, q) => p.s - q.s);
}
