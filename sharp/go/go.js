/* The main screen: your next lesson and how many you've passed in each topic, from the progress Courses saves on this device
   (localStorage mds-progress). ORDER and TOPICS must match sharp/learn/app.js (dev/go.test.mjs checks). */
(function(){
"use strict";
var ORDER = ['money','investing','funding','business','statements','why-business','buy-back-time','ai-at-work','automate-ai','mkt-basics','mkt-channels','mkt-measure','mkt-words','mkt-social','negotiation','scripts','persuasion','pitching','pressure','voice','investor-interest','best-of-investors'];
var TOPICS = { finance: ['money','investing','funding'], business: ['business','statements','why-business','buy-back-time','ai-at-work','automate-ai'], marketing: ['mkt-basics','mkt-channels','mkt-measure','mkt-words','mkt-social'], negotiation: ['negotiation','scripts','persuasion'], investors: ['pitching','pressure','voice','investor-interest','best-of-investors'] };
function draw(){
  var p = {}; try{ p = JSON.parse(localStorage.getItem('mds-progress') || '{}') || {}; }catch(e){}
  function passed(id){ return !!(p[id] && p[id].passed); }
  var n = ORDER.filter(passed).length, next = ORDER.filter(function(id){ return !passed(id); })[0], b = document.getElementById('go-next');
  if(n){
    b.href = '../learn/index.html' + (next ? '#' + next : '');
    b.textContent = next ? 'Continue: Lesson ' + (ORDER.indexOf(next) + 1) + ' →' : 'Open the courses →';
    document.getElementById('go-n').textContent = next ? n + ' of 22 done. Your place is saved on this device.' : 'All 22 done. Go back to any of them.';
  }
  Object.keys(TOPICS).forEach(function(k){
    var d = TOPICS[k].filter(passed).length, t = document.querySelector('[data-go="' + k + '"]');
    t.textContent = d ? d + ' of ' + TOPICS[k].length + ' done' : TOPICS[k].length + ' lessons'; t.classList.toggle('on', d > 0);
  });
}
draw(); addEventListener('pageshow', function(e){ if(e.persisted) draw(); });
})();
