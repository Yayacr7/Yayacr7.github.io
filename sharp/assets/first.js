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
// A tap on the coach button before the page has finished loading is never lost: it says "Opening…" at once, and voice.js opens the
// window as soon as it's ready. SharpWait('words') shows the little line, SharpWait('') takes it away.
window.SharpWait = function(t){
  var d = document.getElementById('sharp-wait');
  if(!t){ if(d) d.remove(); return; }
  if(!d){ d = document.createElement('div'); d.id = 'sharp-wait'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px);box-sizing:border-box;padding:14px 20px;background:#22d3ee;color:#03222b;border-radius:4px;font:700 16px/1.35 Karla,system-ui,sans-serif;text-align:center'; document.body.appendChild(d); }
  d.textContent = t;
};
document.addEventListener('click', function(e){
  if(window.SharpCherry) return;
  var b = e.target.closest && e.target.closest('.hm-talk [data-cherry]'); if(!b) return;
  e.preventDefault(); window.SharpTapped = true; window.SharpWait('Opening your coach…');
  setTimeout(function(){ if(!window.SharpCherry) window.SharpWait('Your internet is slow or off. Still trying…'); }, 8000);
}, true);
