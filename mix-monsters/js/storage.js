/* =====================================================================
   MIX MONSTERS - storage.js
   Saves progress in localStorage on this device only. Nothing is sent
   anywhere. Every access is wrapped in try/catch so the game still
   works when storage is blocked (private mode, school settings).
   ===================================================================== */
window.MM = window.MM || {};

MM.Storage = (function () {
  var KEY = 'mixMonsters.save.v1';
  var BAK = KEY + '.bak';          // the last good save, kept before every write
  var SAVE_VERSION = 2;
  var available = true;
  var status = 'ok';               // ok | restored | newer | blocked
  var locked = false;              // set just before a reload, so the exit-save cannot undo a reset/restore

  function prefersReducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function defaultState() {
    var now = Date.now();
    return {
      v: SAVE_VERSION,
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
        reducedMotion: prefersReducedMotion(), skipMix: false,
        shake: 100, calmFlash: false,
        fancy: true            // animated backgrounds + cinematic effects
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

  /* Step-by-step upgrades for saves from older versions of the game.
     Each one turns version N into N+1. Keep them forever. */
  var MIGRATIONS = {
    1: function (d) { // v2 added screen-shake strength and gentle flashes
      d.settings = d.settings || {};
      if (typeof d.settings.shake !== 'number') d.settings.shake = d.settings.reducedMotion ? 0 : 100;
      if (typeof d.settings.calmFlash !== 'boolean') d.settings.calmFlash = false;
      return d;
    }
  };
  function migrate(d) {
    var v = parseInt(d.v, 10) || 1;
    while (v < SAVE_VERSION) { d = MIGRATIONS[v](d); v++; d.v = v; }
    return d;
  }
  /* A save is usable if it parses to an object with the basic parts. */
  function parseSave(raw) {
    if (!raw) return null;
    try {
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
      if (!d.discovered || typeof d.discovered !== 'object') return null;
      return d;
    } catch (e) { return null; }
  }

  function load() {
    var state = defaultState();
    status = 'ok';
    try {
      var raw = window.localStorage.getItem(KEY);
      var d = parseSave(raw);
      if (raw && !d) {                         // damaged: fall back to the backup
        d = parseSave(window.localStorage.getItem(BAK));
        status = d ? 'restored' : 'ok';
      }
      if (d && (parseInt(d.v, 10) || 1) > SAVE_VERSION) {
        status = 'newer';                      // from a newer game: never overwrite it
      } else if (d) {
        state = merge(state, migrate(d));
        state.v = SAVE_VERSION;
      }
    } catch (e) {
      available = false; status = 'blocked';
    }
    return fixUp(state);
  }

  function fixUp(state) {
    // Starters for Fire, Water, Earth, Air are always yours.
    ['fire', 'water', 'earth', 'air'].forEach(function (id) {
      if (!state.discovered[id]) state.discovered[id] = state.created;
    });
    // Drop anything that no longer exists in the data files.
    Object.keys(state.discovered).forEach(function (id) { if (!MM.MONSTERS[id]) delete state.discovered[id]; });
    state.habitat.placed = state.habitat.placed.filter(function (id) { return MM.MONSTERS[id] && state.discovered[id]; });
    if (!isFinite(state.goo) || state.goo < 0) state.goo = 0;
    state.goo = Math.floor(state.goo);
    if (!isFinite(state.settings.shake)) state.settings.shake = 100;
    state.settings.shake = Math.max(0, Math.min(100, state.settings.shake));
    return state;
  }

  var saveTimer = null;
  function save(state) {
    if (status === 'newer' || locked) return false;   // protect a newer save / a reset or restore in progress
    try {
      var data = JSON.stringify(state);
      var prev = window.localStorage.getItem(KEY);
      // Keep the last good save as a backup before replacing it.
      if (prev && prev !== data && parseSave(prev)) window.localStorage.setItem(BAK, prev);
      window.localStorage.setItem(KEY, data);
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
    try { window.localStorage.removeItem(KEY); window.localStorage.removeItem(BAK); } catch (e) { /* ignore */ }
    status = 'ok';
  }

  /* ---------- backup codes ----------
     The whole lab as one line of text, to move to another device or keep
     safe. It holds only game progress: there is no name or personal info. */
  var PREFIX = 'MIXMON2:';
  function exportCode(state) {
    var json = JSON.stringify(state);
    return PREFIX + btoa(unescape(encodeURIComponent(json)));
  }
  /* Returns { ok, state, error }. Never touches the current save. */
  function importCode(code) {
    code = String(code || '').replace(/\s+/g, '');
    if (code.indexOf(PREFIX) !== 0) return { ok: false, error: 'That does not look like a MIX MONSTERS backup code.' };
    var d;
    try { d = parseSave(decodeURIComponent(escape(atob(code.slice(PREFIX.length))))); } catch (e) { d = null; }
    if (!d) return { ok: false, error: 'This code is damaged or incomplete. Copy the whole code and try again.' };
    if ((parseInt(d.v, 10) || 1) > SAVE_VERSION) return { ok: false, error: 'This code comes from a newer version of the game. Reload the page and try again.' };
    var st = fixUp(merge(defaultState(), migrate(d)));
    st.v = SAVE_VERSION;
    return { ok: true, state: st };
  }

  return {
    KEY: KEY, SAVE_VERSION: SAVE_VERSION, load: load, save: save, saveSoon: saveSoon, clear: clear,
    defaultState: defaultState, isAvailable: function () { return available; },
    status: function () { return status; }, lock: function () { locked = true; }, exportCode: exportCode, importCode: importCode
  };
})();
