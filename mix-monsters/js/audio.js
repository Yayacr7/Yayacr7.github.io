/* =====================================================================
   MIX MONSTERS - audio.js
   All sounds and music are made live with the Web Audio API (no files).
   The audio context starts on the first tap/click (browser rule).
   ===================================================================== */
window.MM = window.MM || {};

MM.Audio = (function () {
  var ctx = null, master = null, sfxGain = null, musicGain = null;
  var musicTimer = null, musicOn = false, nextNoteTime = 0, step = 0;

  function settings() { return (MM.state && MM.state.settings) || { sound: true, music: false, volume: 0.7 }; }

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.connect(master);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
      applyVolume();
      return true;
    } catch (e) { ctx = null; return false; }
  }
  function applyVolume() {
    if (!master) return;
    master.gain.value = settings().volume;
    sfxGain.gain.value = settings().sound ? 0.6 : 0;
  }

  /* One simple tone with an envelope. */
  function tone(freq, start, dur, type, vol, slideTo, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(start); o.stop(start + dur + 0.05);
  }
  function noise(start, dur, vol, from, to) {
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(from || 3000, start); f.frequency.exponentialRampToValueAtTime(to || 200, start + dur);
    var g = ctx.createGain(); g.gain.setValueAtTime(vol || 0.3, start); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain); src.start(start); src.stop(start + dur);
  }

  var SOUNDS = {
    tap: function (t) { tone(660, t, 0.08, 'sine', 0.2, 880); },
    pick: function (t) { tone(420, t, 0.12, 'sine', 0.3, 700); },
    drop: function (t) { tone(300, t, 0.15, 'sine', 0.35, 140); tone(900, t + 0.04, 0.08, 'triangle', 0.12); },
    bloop: function (t) { tone(520, t, 0.14, 'sine', 0.35, 260); },
    bubble: function (t) { for (var i = 0; i < 6; i++) tone(300 + Math.random() * 500, t + i * 0.12 + Math.random() * 0.05, 0.1, 'sine', 0.18, 900 + Math.random() * 400); },
    rumble: function (t) { noise(t, 1.3, 0.18, 600, 120); tone(70, t, 1.3, 'triangle', 0.25, 110); },
    discover: function (t) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, t + i * 0.08, 0.35, 'triangle', 0.25); }); tone(2093, t + 0.45, 0.4, 'sine', 0.1); },
    epic: function (t) {
      [392, 494, 587, 784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.07, 0.5, 'triangle', 0.22); });
      [523, 659, 784].forEach(function (f) { tone(f, t + 0.55, 1.2, 'sawtooth', 0.06); tone(f * 2, t + 0.55, 1.2, 'sine', 0.08); });
      for (var i = 0; i < 8; i++) tone(2000 + Math.random() * 2000, t + 0.6 + i * 0.08, 0.15, 'sine', 0.06);
    },
    known: function (t) { tone(700, t, 0.1, 'sine', 0.25, 1000); tone(1000, t + 0.08, 0.12, 'sine', 0.2); },
    fizzle: function (t) { noise(t, 0.6, 0.25, 4000, 300); tone(400, t, 0.5, 'square', 0.06, 90); },
    coin: function (t) { tone(988, t, 0.08, 'square', 0.12); tone(1319, t + 0.07, 0.2, 'square', 0.12); },
    sparkle: function (t) { for (var i = 0; i < 5; i++) tone(1500 + i * 300, t + i * 0.05, 0.12, 'sine', 0.1); },
    trophy: function (t) { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.1, 0.3, 'triangle', 0.2); }); },
    levelup: function (t) { [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { tone(f, t + i * 0.09, 0.3, 'square', 0.1); }); },
    wrong: function (t) { tone(220, t, 0.25, 'sawtooth', 0.1, 150); },
    yawn: function (t) { tone(500, t, 0.9, 'sine', 0.2, 200); },
    boing: function (t) { tone(180, t, 0.3, 'sine', 0.35, 520); }
  };

  function play(name) {
    if (!settings().sound) return;
    if (!ensure()) return;
    try { SOUNDS[name] && SOUNDS[name](ctx.currentTime + 0.01); } catch (e) { /* ignore */ }
  }

  /* --- Light background music: a gentle loop scheduled ahead of time --- */
  var MELODY = [0, 4, 7, 9, 7, 4, 2, 4, 0, 2, 4, 7, 9, 12, 9, 7];
  var BASS = [0, 0, -5, -5, -3, -3, -7, -7];
  function noteFreq(semi) { return 261.63 * Math.pow(2, semi / 12); }
  function scheduler() {
    while (nextNoteTime < ctx.currentTime + 0.3) {
      var beat = 0.28;
      if (step % 2 === 0 || Math.random() < 0.6) tone(noteFreq(MELODY[step % 16]), nextNoteTime, beat * 0.9, 'triangle', 0.25, null, musicGain);
      if (step % 4 === 0) tone(noteFreq(BASS[(step / 4) % 8] - 12), nextNoteTime, beat * 3.5, 'sine', 0.35, null, musicGain);
      nextNoteTime += beat; step++;
    }
  }
  function startMusic() {
    if (musicOn || !settings().music) return;
    if (!ensure()) return;
    musicOn = true; nextNoteTime = ctx.currentTime + 0.1;
    musicTimer = setInterval(scheduler, 100);
  }
  function stopMusic() { musicOn = false; clearInterval(musicTimer); musicTimer = null; }
  function refresh() {
    applyVolume();
    if (settings().music) startMusic(); else stopMusic();
  }

  // Pause music when the tab is hidden (saves battery on Chromebooks).
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (settings().music || settings().sound) ctx.resume();
  });

  return { play: play, ensure: ensure, startMusic: startMusic, stopMusic: stopMusic, refresh: refresh };
})();

/* Read-aloud for younger kids (built-in browser voice). */
MM.speak = function (text) {
  try {
    if (!window.speechSynthesis) { if (MM.UI) MM.UI.toast('Read-aloud is not available on this device.', '🔇'); return; }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
    if (MM.state) { MM.state.stats.readAloud++; MM.Progress.checkAchievements(); }
  } catch (e) { /* ignore */ }
};
