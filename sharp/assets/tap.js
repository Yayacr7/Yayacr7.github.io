/* Loaded in the <head> of pages with a big coach button (the main screen, home, Courses), so a tap is never lost: before the coach
   is ready it says "Opening…" at once, and voice.js opens the window (and asks the question, if the button has one) as soon as it can.
   data-cherry = open the coach. data-ask="..." = open it and ask that. SharpWait('words') shows the little line, SharpWait('') hides it. */
window.SharpWait = function(t){
  var d = document.getElementById('sharp-wait');
  if(!t){ if(d) d.remove(); return; }
  if(!d){ d = document.createElement('div'); d.id = 'sharp-wait'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px);box-sizing:border-box;padding:14px 20px;background:#22d3ee;color:#03222b;border-radius:4px;font:700 16px/1.35 Karla,system-ui,sans-serif;text-align:center'; document.body.appendChild(d); }
  d.textContent = t;
};
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-ask],[data-cherry]'); if(!b) return;
  var q = b.getAttribute('data-ask');
  if(window.SharpCherry){ if(q){ e.preventDefault(); window.SharpCherry.ask(q); } return; }   // data-cherry buttons are wired by voice.js
  e.preventDefault(); window.SharpTapped = q || true; window.SharpWait('Opening your coach…');
  setTimeout(function(){ if(!window.SharpCherry) window.SharpWait('Your internet is slow or off. Still trying…'); }, 8000);
}, true);
