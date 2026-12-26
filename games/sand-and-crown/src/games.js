// Every game, in story order.
import { GAMES as G } from './events.js';
import { MORE as M } from './more.js';
const g = id => M[id] || G.find(q => q.id === id);
export const GAMES = ['hundred', 'arrows', 'wheels', 'roll', 'floor', 'beasts', 'dark', 'panther', 'tower', 'colossus', 'champions', 'flood', 'war', 'last', 'endless'].map(g);
