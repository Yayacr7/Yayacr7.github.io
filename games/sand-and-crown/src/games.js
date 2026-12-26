// Every game, in story order.
import { GAMES as G } from './events.js';
import { MORE as M } from './more.js';
import { Ring } from './ring.js';
M.ring = { id: 'ring', n: 'The Ring', C: Ring, extra: true, line: 'One against one. First to win two rounds.', keys: [['attack', 'Strike. Keep tapping for a combo'], ['heavy', 'Finisher'], ['block', 'Block'], ['dodge', 'Roll'], ['style', 'Sword, Storm Fists, Stone Guard, Open Hand'], ['call', 'When the crowd bar is full: roar, heal and hit harder']] };
const g = id => M[id] || G.find(q => q.id === id);
export const GAMES = ['hundred', 'arrows', 'wheels', 'roll', 'floor', 'beasts', 'dark', 'panther', 'tower', 'colossus', 'champions', 'flood', 'war', 'last', 'endless', 'ring'].map(g);
