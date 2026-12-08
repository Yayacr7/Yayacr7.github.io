/* =====================================================================
   MIX MONSTERS - progress.js
   Lab Level + XP, missions, achievements (Trophy Shelf), the daily
   visit reward and the Daily Mystery Mix.
   Motivating, not manipulative: no timers that punish, streaks only pause.
   ===================================================================== */
window.MM = window.MM || {};

/* Total XP needed to REACH a level. Level 1 = 0 XP.
   Each level needs a bit more than the last. */
MM.xpForLevel = function (level) {
  var total = 0;
  for (var l = 2; l <= level; l++) total += 30 + 15 * (l - 2);
  return total;
};
MM.MAX_LEVEL = 30;

/* Habitat themes and the level that unlocks them. */
MM.THEMES = {
  meadow:  { name: 'Sunny Meadow',  level: 1 },
  volcano: { name: 'Volcano',       level: 3 },
  ocean:   { name: 'Ocean',         level: 5 },
  candy:   { name: 'Candy Land',    level: 7 },
  space:   { name: 'Outer Space',   level: 9 },
  crystal: { name: 'Crystal Cave',  level: 11 }
};

MM.todayStr = function (d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
/* Simple string hash, so a date always picks the same thing for everyone. */
MM.hash = function (s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

MM.countDiscovered = function (state, filterFn) {
  return Object.keys(state.discovered).filter(function (id) {
    return MM.MONSTERS[id] && (!filterFn || filterFn(MM.MONSTERS[id]));
  }).length;
};

/* Undiscovered monsters you could make right now (both parents found). */
MM.mixableNow = function (state) {
  return MM.MONSTER_LIST.filter(function (m) {
    var p = MM.PARENTS[m.id];
    return p && !state.discovered[m.id] && state.discovered[p[0]] && state.discovered[p[1]];
  });
};

/* ------------------------- Achievements ------------------------- */
(function () {
  var A = [];
  function add(id, icon, name, desc, test) { A.push({ id: id, icon: icon, name: name, desc: desc, test: test }); }
  function n(s) { return MM.countDiscovered(s); }
  function anyOf(r) { return function (s) { return MM.countDiscovered(s, function (m) { return m.rarity === r; }) > 0; }; }
  var total = MM.MONSTER_LIST.length;

  add('first_mix', '🧪', 'First Mix!', 'Discover your first new monster.', function (s) { return n(s) > 4; });
  add('d10', '📗', 'Monster Rookie', 'Have 10 monsters.', function (s) { return n(s) >= 10; });
  add('d25', '📘', 'Lab Assistant', 'Have 25 monsters.', function (s) { return n(s) >= 25; });
  add('d50', '📙', 'Mad Scientist', 'Have 50 monsters.', function (s) { return n(s) >= 50; });
  add('d75', '📕', 'Professor Goo', 'Have 75 monsters.', function (s) { return n(s) >= 75; });
  add('d100', '🎓', 'Monster Master', 'Have 100 monsters.', function (s) { return n(s) >= 100; });
  add('d_all', '🏆', 'Lab Legend', 'Discover every single monster.', function (s) { return n(s) >= total; });
  add('rare1', '◆', 'Ooh, Rare!', 'Find a Rare monster.', anyOf('rare'));
  add('epic1', '★', 'Epic Moment', 'Find an Epic monster.', anyOf('epic'));
  add('legend1', '♛', 'Living Legend', 'Find a Legendary monster.', anyOf('legendary'));
  add('secret1', '🔮', 'Secret Finder', 'Find a Secret monster.', anyOf('secret'));
  var SECRET_COUNT = MM.MONSTER_LIST.filter(function (m) { return m.rarity === 'secret'; }).length;
  add('secret_all', '🗝️', 'Secret Keeper', 'Find all ' + SECRET_COUNT + ' Secret monsters.', function (s) { return MM.countDiscovered(s, function (m) { return m.rarity === 'secret'; }) >= SECRET_COUNT; });
  add('legend_all', '👑', 'Legend Collector', 'Find every Legendary monster.', function (s) {
    return MM.MONSTER_LIST.every(function (m) { return m.rarity !== 'legendary' || s.discovered[m.id]; });
  });
  MM.ELEMENT_ORDER.forEach(function (el) {
    var E = MM.ELEMENTS[el];
    add('el_' + el, E.icon, E.name + ' Expert', 'Find every ' + E.name + ' monster.', function (s) {
      return MM.MONSTER_LIST.every(function (m) { return m.element !== el || s.discovered[m.id]; });
    });
  });
  add('fizzle10', '💨', 'Oops, Again!', 'Have 10 mixes fizzle. Mistakes are science!', function (s) { return s.stats.fizzles >= 10; });
  add('mix100', '🌀', 'Mix Maniac', 'Mix 100 times.', function (s) { return s.stats.mixes >= 100; });
  add('lvl5', '⭐', 'Level 5 Lab', 'Reach Lab Level 5.', function (s) { return s.level >= 5; });
  add('lvl10', '🌟', 'Level 10 Lab', 'Reach Lab Level 10.', function (s) { return s.level >= 10; });
  add('play_catch', '🪣', 'Goo Catcher', 'Play Goo Catch.', function (s) { return s.stats.played.catch > 0; });
  add('play_match', '🃏', 'Memory Lane', 'Play Monster Match.', function (s) { return s.stats.played.match > 0; });
  add('play_rush', '⏱️', 'Recipe Racer', 'Play Mix Rush.', function (s) { return s.stats.played.rush > 0; });
  add('catch500', '💚', 'Goo Grabber', 'Score 500 in Goo Catch.', function (s) { return s.high.catch >= 500; });
  add('match_clear', '🧠', 'Perfect Memory', 'Clear a whole Monster Match board.', function (s) { return s.stats.matchClears > 0; });
  add('rush10', '🧙', 'Recipe Wizard', 'Get 10 right in a row in Mix Rush.', function (s) { return s.stats.rushBestStreak >= 10; });
  add('hab5', '🏡', 'Cozy Home', 'Place 5 monsters in your habitat.', function (s) { return s.habitat.placed.length >= 5; });
  add('hab_full', '🏘️', 'Full House', 'Fill every habitat spot.', function (s) { return s.habitat.placed.length >= MM.HABITAT_SLOTS; });
  add('theme', '🎨', 'Home Makeover', 'Change your habitat theme.', function (s) { return s.stats.themeChanges > 0; });
  add('goo500', '🫙', 'Goo Hoarder', 'Earn 500 Goo in total.', function (s) { return s.gooEarned >= 500; });
  add('shop1', '🎩', 'Dress Up!', 'Buy something in the shop.', function (s) { return s.stats.bought > 0; });
  add('hint1', '🔍', 'Sneaky Peek', 'Use a hint in the Monster Book.', function (s) { return s.stats.hintsUsed > 0; });
  add('streak7', '📅', 'Week of Wonder', 'Collect all 7 daily rewards.', function (s) { return s.daily.weeks > 0; });
  add('share1', '📣', 'Show-Off', 'Share your lab with a friend.', function (s) { return s.stats.shares > 0; });
  add('mystery1', '❔', 'Mystery Solved', 'Solve a Daily Mystery Mix.', function (s) { return s.stats.mysterySolved > 0; });
  add('tap50', '💕', 'Best Friends', 'Tap habitat monsters 50 times.', function (s) { return s.stats.habitatTaps >= 50; });
  add('listen', '🔊', 'Listen Up', 'Use read-aloud on a monster.', function (s) { return s.stats.readAloud > 0; });
  add('missions5', '🎯', 'Mission Pro', 'Complete 5 missions.', function (s) { return s.stats.missionsDone >= 5; });
  MM.ACHIEVEMENTS = A;
})();

MM.HABITAT_SLOTS = 10;

/* ---------------------- Progress engine ---------------------- */
MM.Progress = (function () {
  var S = function () { return MM.state; };

  /* Add XP; handles level ups and their rewards. */
  function addXP(amount) {
    var s = S();
    s.xp += amount;
    var ups = [];
    while (s.level < MM.MAX_LEVEL && s.xp >= MM.xpForLevel(s.level + 1)) {
      s.level++;
      ups.push(s.level);
    }
    ups.forEach(onLevelUp);
    if (MM.UI && MM.UI.updateHeader) MM.UI.updateHeader();
    return ups;
  }

  function onLevelUp(level) {
    var s = S();
    var unlocked = [];
    MM.ELEMENT_ORDER.forEach(function (el) {
      if (MM.ELEMENTS[el].unlock === level && !s.discovered[el]) {
        s.discovered[el] = Date.now();
        s.unseen[el] = 1;
        unlocked.push(el);
      }
    });
    var themes = Object.keys(MM.THEMES).filter(function (t) { return MM.THEMES[t].level === level; });
    s.goo += 20; s.gooEarned += 20;
    if (MM.UI && MM.UI.queueLevelUp) MM.UI.queueLevelUp(level, unlocked, themes);
  }

  function giveGoo(n) {
    var s = S();
    s.goo += n; s.gooEarned += n;
    if (MM.UI && MM.UI.updateHeader) MM.UI.updateHeader();
  }

  /* ---------------- Missions ---------------- */
  var TYPES = ['discoverEl', 'discover', 'mix', 'score', 'place', 'collect', 'tap', 'play'];

  function missionText(m) {
    switch (m.type) {
      case 'discoverEl': return 'Discover ' + m.target + ' new ' + MM.ELEMENTS[m.el].name + ' monster' + (m.target > 1 ? 's' : '');
      case 'discover': return 'Discover ' + m.target + ' new monsters';
      case 'mix': return 'Mix ' + m.target + ' times in the Lab';
      case 'score': return 'Score ' + m.target + ' in ' + MM.GAME_NAMES[m.game];
      case 'place': return 'Have ' + m.target + ' monsters in your habitat';
      case 'collect': return 'Collect ' + m.target + ' Goo from your habitat';
      case 'tap': return 'Tap habitat monsters ' + m.target + ' times';
      case 'play': return 'Play ' + m.target + ' mini-games';
    }
    return '';
  }

  function makeMission(exclude) {
    var s = S();
    var mixable = MM.mixableNow(s);
    var discoveredCount = MM.countDiscovered(s);
    var options = TYPES.filter(function (t) { return exclude.indexOf(t) < 0; }).filter(function (t) {
      if (t === 'discoverEl' || t === 'discover') return mixable.length > 0;
      if (t === 'place') return discoveredCount >= 3;
      if (t === 'score') return true;
      return true;
    });
    var type = options[Math.floor(Math.random() * options.length)] || 'mix';
    var m = { type: type, progress: 0, reward: 30 + Math.floor(Math.random() * 3) * 10, xp: 15 };
    if (type === 'discoverEl') {
      var els = {};
      mixable.forEach(function (x) { els[x.element] = (els[x.element] || 0) + 1; });
      var keys = Object.keys(els);
      m.el = keys[Math.floor(Math.random() * keys.length)];
      var left = MM.MONSTER_LIST.filter(function (x) { return x.element === m.el && !s.discovered[x.id]; }).length;
      m.target = Math.max(1, Math.min(2, left));
      m.reward += 10;
    } else if (type === 'discover') {
      m.target = Math.min(3, mixable.length + 1);
    } else if (type === 'mix') {
      m.target = 10 + 5 * Math.floor(Math.random() * 3);
    } else if (type === 'score') {
      var games = ['catch'];
      if (discoveredCount >= 4) games.push('match');
      if (MM.countDiscovered(s, function (x) { return !x.starter; }) >= 3) games.push('rush');
      m.game = games[Math.floor(Math.random() * games.length)];
      m.target = { catch: 300, match: 400, rush: 300 }[m.game] + Math.min(300, s.level * 20);
      m.target = Math.round(m.target / 50) * 50;
    } else if (type === 'place') {
      m.target = Math.min(5, discoveredCount, MM.HABITAT_SLOTS);
    } else if (type === 'collect') {
      m.target = 30 + 10 * Math.floor(Math.random() * 3);
    } else if (type === 'tap') {
      m.target = 15;
    } else if (type === 'play') {
      m.target = 2;
    }
    m.text = missionText(m);
    return m;
  }

  function fillMissions() {
    var s = S();
    while (s.missions.length < 3) {
      s.missions.push(makeMission(s.missions.map(function (m) { return m.type; })));
    }
  }

  /* Called when something happens in the game. */
  function event(type, data) {
    var s = S();
    data = data || {};
    s.missions.forEach(function (m) {
      if (m.done) return;
      if (m.type === 'discoverEl' && type === 'discover' && MM.MONSTERS[data.id].element === m.el) m.progress++;
      if (m.type === 'discover' && type === 'discover') m.progress++;
      if (m.type === 'mix' && type === 'mix') m.progress++;
      if (m.type === 'score' && type === 'score' && data.game === m.game) m.progress = Math.max(m.progress, data.score);
      if (m.type === 'collect' && type === 'collect') m.progress += data.amount;
      if (m.type === 'tap' && type === 'tap') m.progress++;
      if (m.type === 'play' && type === 'play') m.progress++;
      if (m.type === 'place') m.progress = s.habitat.placed.length;
      if (m.progress >= m.target) {
        m.progress = m.target;
        m.done = true;
        if (MM.UI) MM.UI.toast('Mission done: ' + m.text + '! Claim it in Missions.', '🎯');
      }
    });
    checkAchievements();
    MM.Storage.saveSoon(s);
    if (MM.UI && MM.UI.updateBadges) MM.UI.updateBadges();
  }

  function claimMission(index) {
    var s = S();
    var m = s.missions[index];
    if (!m || !m.done) return false;
    giveGoo(m.reward);
    addXP(m.xp);
    s.stats.missionsDone++;
    s.missions.splice(index, 1);
    fillMissions();
    checkAchievements();
    MM.Storage.save(s);
    return m;
  }

  function checkAchievements() {
    var s = S();
    MM.ACHIEVEMENTS.forEach(function (a) {
      if (!s.achievements[a.id] && a.test(s)) {
        s.achievements[a.id] = Date.now();
        giveGoo(15);
        if (MM.UI) MM.UI.toast('Trophy: ' + a.name + '! (+15 Goo)', a.icon);
        if (MM.Audio) MM.Audio.play('trophy');
      }
    });
  }

  /* ---------------- Daily reward ---------------- */
  MM.DAILY_REWARDS = [10, 15, 20, 30, 40, 50, 100];
  /* Returns {day, amount} if today's reward is waiting, else null.
     Missing days never resets the streak; it only pauses. */
  function dailyWaiting() {
    var s = S();
    if (s.daily.last === MM.todayStr()) return null;
    return { day: s.daily.day, amount: MM.DAILY_REWARDS[s.daily.day] };
  }
  function claimDaily() {
    var s = S();
    var w = dailyWaiting();
    if (!w) return null;
    giveGoo(w.amount);
    s.daily.last = MM.todayStr();
    s.daily.day++;
    if (s.daily.day >= 7) { s.daily.day = 0; s.daily.weeks++; }
    checkAchievements();
    MM.Storage.save(s);
    return w;
  }

  /* ---------------- Daily Mystery Mix ---------------- */
  /* Same for everyone on the same date (seeded by the date only). */
  function mystery(dateStr) {
    var pool = MM.MONSTER_LIST.filter(function (m) { return m.riddle; });
    var m = pool[MM.hash('mystery-' + (dateStr || MM.todayStr())) % pool.length];
    return m;
  }
  function checkMystery(foundId) {
    var s = S();
    var m = mystery();
    if (foundId === m.id && s.daily.mysteryDone !== MM.todayStr()) {
      s.daily.mysteryDone = MM.todayStr();
      s.stats.mysterySolved++;
      giveGoo(40);
      return true;
    }
    return false;
  }

  return {
    addXP: addXP, giveGoo: giveGoo, event: event, fillMissions: fillMissions,
    claimMission: claimMission, checkAchievements: checkAchievements,
    dailyWaiting: dailyWaiting, claimDaily: claimDaily,
    mystery: mystery, checkMystery: checkMystery, missionText: missionText
  };
})();

MM.GAME_NAMES = { catch: 'Goo Catch', match: 'Monster Match', rush: 'Mix Rush' };
