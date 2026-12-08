/* =====================================================================
   MIX MONSTERS - scene.js
   Animated, living backgrounds behind every screen (one layer behind
   #app). Must respect MM.state.settings.fancy and .reducedMotion, pause
   when the tab is hidden, and never block clicks.
   API used by the rest of the game:
     MM.Scene.init()                 once at start (main.js)
     MM.Scene.setScreen(name, prev)  every screen change (ui.js)
     MM.Scene.refresh()              after the Fancy graphics setting changes
   ===================================================================== */
window.MM = window.MM || {};
MM.Scene = (function () {
  function init() {}
  function setScreen() {}
  function refresh() {}
  return { init: init, setScreen: setScreen, refresh: refresh };
})();
