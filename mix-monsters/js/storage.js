/* =====================================================================
   MIX MONSTERS - storage.js
   Saves progress in localStorage on this device only. Nothing is sent
   anywhere. Every access is wrapped in try/catch so the game still
   works when storage is blocked (private mode, school settings).
   ===================================================================== */
window.MM = window.MM || {};

MM.Storage = (function () {
  var KEY = 'mixMonsters.save.v1';
  var available = true;

  function prefersReducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function defaultState() {
    var now = Date.now();
    return {
      v: 1,
      created: now,
      discovered: {},          // monsterId -> time found
      unseen: {},              // monsterId -> 1 while it shows a NEW badge in the book
      goo: 25, gooEarned: 0,
      xp: 0, level: 1,
      stats: {
        mixes: 0, fizzles: 0, hintsUsed: 0, habitatTaps: 0, gooCollected: 0,
        missionsDone: 0, shares: 0, readAloud: 0, bought: 0, mysterySolved: 0,
        rushBestStreak: 0, matchClears: 0, themeChanges: 0,
        played: { catch: 0, match: 0, rush: 0 }
      },
      hints: {},               // monsterId -> number of ingredients revealed (1 or 2)
      owned: { cauldron_classic: 1 },
      cauldronSkin: 'cauldron_classic',
      outfits: {},             // monsterId -> { hat: itemId, acc: itemId }
      habitat: { theme: 'meadow', placed: [], decor: [], tank: 0, lastTick: now },
      high: { catch: 0, match: 0, rush: 0 },
      missions: [],
      achievements: {},
      daily: { last: '', day: 0, weeks: 0, mysteryDone: '' },
      settings: {
        music: true, sound: true, volume: 0.7, readAloud: true,
        reducedMotion: prefersReducedMotion(), skipMix: false
      },
      tutorialDone: false,
      seenMixAnim: false
    };
  }

  /* Fill in anything missing from an older or damaged save. */
  function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      if (!(k in saved)) return;
      var b = base[k], s = saved[k];
      if (b && typeof b === 'object' && !Array.isArray(b)) {
        base[k] = (s && typeof s === 'object' && !Array.isArray(s)) ? merge(b, s) : b;
        // keep keys the default does not know (e.g. discovered ids)
        if (s && typeof s === 'object' && !Array.isArray(s)) Object.keys(s).forEach(function (k2) { if (!(k2 in base[k])) base[k][k2] = s[k2]; });
      } else if (Array.isArray(b)) {
        base[k] = Array.isArray(s) ? s : b;
      } else if (typeof s === typeof b) {
        base[k] = s;
      }
    });
    return base;
  }

  function load() {
    var state = defaultState();
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) state = merge(state, JSON.parse(raw));
    } catch (e) {
      available = false;
    }
    // Starters for Fire, Water, Earth, Air are always yours.
    ['fire', 'water', 'earth', 'air'].forEach(function (id) {
      if (!state.discovered[id]) state.discovered[id] = state.created;
    });
    // Drop anything that no longer exists in the data files.
    Object.keys(state.discovered).forEach(function (id) { if (!MM.MONSTERS[id]) delete state.discovered[id]; });
    state.habitat.placed = state.habitat.placed.filter(function (id) { return MM.MONSTERS[id] && state.discovered[id]; });
    if (!isFinite(state.goo) || state.goo < 0) state.goo = 0;
    return state;
  }

  var saveTimer = null;
  function save(state) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      available = true;
      return true;
    } catch (e) {
      available = false;
      return false;
    }
  }
  /* Save soon (groups many quick changes into one write). */
  function saveSoon(state) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { save(state); }, 250);
  }

  function clear() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  return {
    KEY: KEY, load: load, save: save, saveSoon: saveSoon, clear: clear,
    defaultState: defaultState, isAvailable: function () { return available; }
  };
})();
