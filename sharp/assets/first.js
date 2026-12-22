/* Until 2026-12-22 the home page sent people to the 60-second demo on their first 3 visits. Now the home page is the first
   screen for everyone and the demo is a link (footer, Tools page). SHARP_DEMO_VISITS below turns the old way back on. Runs in <head> of the home page, before anything draws.
   A visit = one browser session (sessionStorage), counted in localStorage `sharp-visits`.
   Skips for: links into the app (#something), ?home, search-engine bots / test browsers, and anyone who already went into
   the app from the demo ("Try Sharp now" / "Go to Sharp": localStorage `sharp-in-app`), so nobody is sent back to it. */
var SHARP_DEMO_VISITS = 0;   // owner, 2026-12-22: the redesigned first screen is what people see when they open sharpbasics.com (3 = the old way)
(function(){
  try{
    if(location.hash || /[?&]home\b/.test(location.search)) return;
    if(/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
    var n = parseInt(localStorage.getItem('sharp-visits'), 10) || 0;
    if(sessionStorage.getItem('sharp-visit') !== '1'){ n++; localStorage.setItem('sharp-visits', String(n)); sessionStorage.setItem('sharp-visit', '1'); }
    if(n > SHARP_DEMO_VISITS || sessionStorage.getItem('sharp-demo-visit') === '1' || localStorage.getItem('sharp-in-app') === '1') return;
    window.SharpLeaving = true;   // assets/intro.js waits for the demo page instead of showing here
    location.replace('demo/index.html');
  }catch(e){}
})();
