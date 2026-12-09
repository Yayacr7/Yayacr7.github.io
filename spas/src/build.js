/* Builds spas/<slug>/index.html from the data below. Run: node spas/src/build.js
   Design system: "Soft UI Evolution" (Hero-Centric + Social Proof) for Serenity Spa:
   soft pink #E8B4B8, sage #A8D5BA, gold CTA #D4AF37, warm white #FFF5F5,
   charcoal text #2D3436, Cormorant Garamond + Montserrat.

   Honesty rules (CLAUDE.md): only real facts. Anything empty below shows as a
   marked placeholder on the page, never as an invented value. Reviews are shown
   only if they are real and the client agreed to share them. */
const fs = require('fs');
const path = require('path');

const SPAS = [{
  slug: 'serenity-spa',
  name: 'Serenity Spa',
  city: '',            // e.g. 'Maple Grove, Minnesota'
  phone: '',           // e.g. '(763) 555-0123' (only the spa's real number)
  email: '',
  address: '',
  hours: [],           // e.g. [['Mon to Fri', '9am to 7pm'], ['Sat', '9am to 5pm'], ['Sun', 'Closed']]
  googleReviewsUrl: '',// link to their Google reviews, once known
  heroNote: '',        // e.g. 'Sample photo' if images/hero.jpg is not their own
  /* The services are a sample menu until the spa confirms its own. */
  servicesAreSample: true,
  services: [
    { icon: 'hands', name: 'Relaxation massage', desc: 'Long, flowing strokes to ease tension and quiet a busy mind.', mins: '60 or 90 min', price: '' },
    { icon: 'stone', name: 'Hot stone massage', desc: 'Warm, smooth stones melt tight muscles and slow everything down.', mins: '75 min', price: '' },
    { icon: 'drop', name: 'Signature facial', desc: 'Cleanse, exfoliate and hydrate, matched to your skin on the day.', mins: '60 min', price: '' },
    { icon: 'leaf', name: 'Aromatherapy ritual', desc: 'A calming massage with essential oils chosen with you.', mins: '60 min', price: '' },
    { icon: 'sparkle', name: 'Body polish', desc: 'A gentle scrub and rich moisture for soft, glowing skin.', mins: '45 min', price: '' },
    { icon: 'lotus', name: 'Hand and foot ritual', desc: 'Warm soak, scrub and massage for the parts that work hardest.', mins: '45 min', price: '' }
  ],
  /* ONLY real reviews, with the client's permission: { quote, name, source } */
  reviews: []
}];

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tel = s => String(s).replace(/[^\d+]/g, '');
const ph = label => `<span class="ph">${esc(label)}</span>`;

/* simple line icons, drawn here (no emoji, no icon font) */
const ICONS = {
  hands: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M10 10V5a1.5 1.5 0 0 1 3 0v6"/><path d="M13 10.5V6.5a1.5 1.5 0 0 1 3 0V13"/><path d="M7 11l-.8-.9a1.6 1.6 0 0 0-2.5 2l3.6 5A5 5 0 0 0 11.4 19H13a4 4 0 0 0 4-4v-2"/>',
  stone: '<ellipse cx="12" cy="17.5" rx="7.5" ry="2.8"/><ellipse cx="12" cy="11.6" rx="5.5" ry="2.3"/><ellipse cx="12" cy="6.6" rx="3.4" ry="1.7"/>',
  drop: '<path d="M12 3.5c3 3.8 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.7 6-10.5z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.5 2.5"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
  sparkle: '<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  lotus: '<path d="M12 19c-3.5 0-7-2-8-5 2.5-.4 5 .4 8 3 3-2.6 5.5-3.4 8-3-1 3-4.5 5-8 5z"/><path d="M12 17c-2-2.2-2.6-5.4-1.2-9.5.4-1.2.8-2 1.2-2.5.4.5.8 1.3 1.2 2.5 1.4 4.1.8 7.3-1.2 9.5z"/><path d="M8.6 15.6C6.8 13.9 6 11.4 6.4 8.4c1.6.4 3 1.2 4 2.4"/><path d="M15.4 15.6c1.8-1.7 2.6-4.2 2.2-7.2-1.6.4-3 1.2-4 2.4"/>'
};
const icon = (k, cls) => `<svg class="${cls || 'ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

function page(s) {
  const hasPhone = !!s.phone;
  const where = s.city ? esc(s.city) : ph('Add city');
  const services = s.services.map((v, i) => `
        <article class="card svc">
          <span class="badge">${icon(v.icon)}</span>
          <h3>${esc(v.name)}</h3>
          <p>${esc(v.desc)}</p>
          <div class="meta"><span>${esc(v.mins)}</span><span>${v.price ? esc(v.price) : ph('Add price')}</span></div>
          <a class="link" href="#book" data-service="${esc(v.name)}">Book this<span aria-hidden="true"> &rarr;</span></a>
        </article>`).join('');
  const reviews = s.reviews.length
    ? `<div class="quotes">${s.reviews.map(r => `
        <figure class="card quote">
          <blockquote>&ldquo;${esc(r.quote)}&rdquo;</blockquote>
          <figcaption>${esc(r.name)}${r.source ? ` <span>&middot; ${esc(r.source)}</span>` : ''}</figcaption>
        </figure>`).join('')}</div>`
    : `<div class="card slot">
          ${icon('lotus', 'ic big')}
          <h3>Your clients' own words go here</h3>
          <p>Real reviews from ${esc(s.name)} clients: Google reviews, or quotes clients have agreed to share. Nothing here is ever written for them.</p>
          ${s.googleReviewsUrl ? `<a class="btn btn-soft" href="${esc(s.googleReviewsUrl)}" rel="noopener" target="_blank">Read our Google reviews</a>` : `<p class="small">${ph('Add Google reviews link')}</p>`}
        </div>`;
  const hours = s.hours.length
    ? `<ul class="hours">${s.hours.map(h => `<li><span>${esc(h[0])}</span><span>${esc(h[1])}</span></li>`).join('')}</ul>`
    : ph('Add opening hours');
  const mapQ = s.address || (s.city ? s.name + ' ' + s.city : '');
  const options = s.services.map(v => `<option>${esc(v.name)}</option>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(s.name)}${s.city ? ' · ' + esc(s.city) : ''}</title>
<meta name="description" content="${esc(s.name)}: massage, facials and body treatments in a calm, unhurried space. Book your visit.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{
  --pink:#E8B4B8; --sage:#A8D5BA; --gold:#D4AF37; --gold-hover:#C9A42F; --bg:#FFF5F5; --ink:#2D3436;
  --muted:#55606A; --rose-ink:#8E4D55; --sage-ink:#3D6B50; --card:#FFFFFF; --line:rgba(45,52,54,.08);
  --shadow:0 18px 40px -18px rgba(45,52,54,.18),0 2px 8px rgba(45,52,54,.05);
  --shadow-up:0 24px 48px -18px rgba(45,52,54,.24),0 4px 12px rgba(45,52,54,.06);
  --r:28px; --ease:cubic-bezier(.2,.7,.2,1);
  --serif:'Cormorant Garamond',Georgia,'Times New Roman',serif;
  --sans:'Montserrat',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.65 var(--sans);overflow-x:hidden}
img{max-width:100%;display:block}
a{color:inherit}
a,button,select,summary,[data-service]{cursor:pointer}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:10px}
.wrap{width:min(1160px,100% - 40px);margin:0 auto}
.skip{position:absolute;left:-999px;top:10px;background:var(--ink);color:#fff;padding:10px 16px;border-radius:12px;z-index:50}
.skip:focus{left:12px}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.08;margin:0;letter-spacing:.005em}
h1{font-size:clamp(2.6rem,5.4vw,4.6rem)}
h2{font-size:clamp(2.1rem,3.8vw,3.1rem)}
h3{font-size:1.55rem}
p{margin:0}
.eyebrow{font:600 .78rem/1 var(--sans);letter-spacing:.18em;text-transform:uppercase;color:var(--rose-ink);margin-bottom:14px}
.lead{font-size:1.08rem;color:var(--muted);max-width:34em}
.small{font-size:.9rem;color:var(--muted)}
.ph{display:inline-block;padding:1px 10px;border:1.5px dashed var(--rose-ink);border-radius:999px;color:var(--rose-ink);font-size:.86em;font-weight:500;line-height:1.6}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 26px;border-radius:999px;border:0;
  font:600 .95rem/1 var(--sans);letter-spacing:.02em;text-decoration:none;transition:transform .2s var(--ease),box-shadow .2s var(--ease),background-color .2s var(--ease)}
.btn-gold{background:var(--gold);color:var(--ink);box-shadow:0 12px 24px -12px rgba(160,125,20,.55)}
.btn-gold:hover{background:var(--gold-hover);transform:translateY(-1px);box-shadow:0 16px 28px -12px rgba(160,125,20,.6)}
.btn-soft{background:var(--card);color:var(--ink);box-shadow:var(--shadow)}
.btn-soft:hover{transform:translateY(-1px);box-shadow:var(--shadow-up)}
.link{font-weight:600;color:var(--sage-ink);text-decoration:none;border-bottom:1.5px solid transparent;transition:border-color .2s var(--ease)}
.link:hover{border-color:currentColor}

/* header */
header{position:sticky;top:0;z-index:20;background:rgba(255,245,245,.86);-webkit-backdrop-filter:saturate(140%) blur(10px);backdrop-filter:saturate(140%) blur(10px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:72px}
.logo{display:inline-flex;align-items:center;gap:10px;text-decoration:none;font:600 1.6rem/1 var(--serif)}
.logo .ic{width:30px;height:30px;color:var(--rose-ink)}
nav ul{display:flex;gap:28px;list-style:none;margin:0;padding:0}
nav a{text-decoration:none;font-weight:500;font-size:.95rem;color:var(--muted);transition:color .2s var(--ease)}
nav a:hover{color:var(--ink)}
.bar .btn{min-height:44px;padding:0 20px}

/* hero */
.hero{position:relative;padding:72px 0 88px;overflow:hidden}
.hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
.hero h1 em{font-style:italic;color:var(--rose-ink)}
.hero .lead{margin:22px 0 32px}
.cta{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px;padding:0;list-style:none}
.chips li{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:var(--card);box-shadow:0 6px 16px -10px rgba(45,52,54,.25);font-size:.88rem;font-weight:500}
.chips .ic{width:18px;height:18px;color:var(--sage-ink)}
.where{margin-top:22px;font-size:.92rem;color:var(--muted)}
.art{position:relative;aspect-ratio:1/1.05;max-width:520px;justify-self:end;width:100%}
.blob{position:absolute;border-radius:58% 42% 55% 45%/45% 55% 45% 55%}
.blob.a{inset:4% 6% 10% 2%;background:var(--pink);opacity:.55}
.blob.b{width:46%;height:42%;right:-2%;bottom:2%;background:var(--sage);opacity:.65;border-radius:44% 56% 38% 62%/52% 40% 60% 48%}
.frame{position:absolute;inset:10% 12% 16% 8%;border-radius:46% 54% 50% 50%/42% 46% 54% 58%;overflow:hidden;background:linear-gradient(160deg,#FCE7E8 0%,#F7DADC 45%,#E3F1E8 100%);box-shadow:var(--shadow-up)}
.frame .photo{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity .6s var(--ease)}
.frame.loaded .photo{opacity:1}
.still{position:absolute;inset:0;display:grid;place-items:center}
.still svg{width:62%;height:auto}
.frame.loaded .still{display:none}
.tag{position:absolute;left:14%;bottom:10%;background:rgba(255,255,255,.88);padding:4px 12px;border-radius:999px;font-size:.75rem;color:var(--muted)}
.floating{position:absolute;right:4%;top:8%;background:var(--card);border-radius:22px;padding:14px 18px;box-shadow:var(--shadow);display:flex;gap:10px;align-items:center;max-width:62%}
.floating .ic{width:26px;height:26px;color:var(--rose-ink);flex:none}
.floating b{display:block;font-family:var(--serif);font-size:1.2rem;line-height:1.1}
.floating span{font-size:.82rem;color:var(--muted)}

section{padding:96px 0}
.head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:18px 40px;margin-bottom:44px}
.head .lead{max-width:30em}

/* cards */
.card{background:var(--card);border-radius:var(--r);box-shadow:var(--shadow);transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.svc{padding:30px 28px;display:flex;flex-direction:column;gap:12px}
.svc:hover{transform:translateY(-3px);box-shadow:var(--shadow-up)}
.badge{width:56px;height:56px;border-radius:20px 26px 22px 28px;display:grid;place-items:center;background:#FBE9EA;color:var(--rose-ink)}
.svc:nth-child(even) .badge{background:#E6F3EB;color:var(--sage-ink)}
.badge .ic{width:28px;height:28px}
.svc p{color:var(--muted);flex:1}
.meta{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:.88rem;font-weight:500;color:var(--ink)}
.meta span:first-child{color:var(--sage-ink)}
.sample{margin-top:22px;font-size:.88rem;color:var(--muted)}

/* reviews */
.soft-bg{background:linear-gradient(180deg,rgba(232,180,184,.16),rgba(168,213,186,.14))}
.slot{max-width:760px;margin:0 auto;text-align:center;padding:46px 36px;display:flex;flex-direction:column;align-items:center;gap:14px}
.slot p{color:var(--muted);max-width:34em}
.ic.big{width:48px;height:48px;color:var(--rose-ink)}
.quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px}
.quote{margin:0;padding:30px}
.quote blockquote{margin:0 0 16px;font:500 1.35rem/1.35 var(--serif)}
.quote figcaption{font-weight:600;font-size:.92rem}
.quote figcaption span{font-weight:400;color:var(--muted)}
.again{margin-top:56px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:16px}
.again h3{font-size:clamp(1.7rem,3vw,2.2rem)}

/* booking */
.book{display:grid;grid-template-columns:.85fr 1.15fr;gap:48px;align-items:start}
.steps{list-style:none;margin:28px 0 0;padding:0;display:grid;gap:18px}
.steps li{display:flex;gap:14px;align-items:flex-start}
.steps b{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--card);box-shadow:var(--shadow);font:600 1.1rem/1 var(--serif);color:var(--rose-ink)}
.steps span{color:var(--muted);padding-top:5px}
.formbox{position:relative;padding:36px}
form{display:grid;grid-template-columns:1fr 1fr;gap:18px}
label{display:flex;flex-direction:column;gap:7px;font-weight:500;font-size:.92rem}
label.full{grid-column:1/-1}
label span{font-weight:400;color:var(--muted)}
input,select,textarea{font:400 1rem/1.4 var(--sans);color:var(--ink);background:#FFFBFB;border:1.5px solid #EAD9DA;border-radius:16px;padding:13px 15px;min-height:50px;width:100%;transition:border-color .2s var(--ease),box-shadow .2s var(--ease)}
textarea{min-height:110px;resize:vertical}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--rose-ink);box-shadow:0 0 0 4px rgba(232,180,184,.45)}
form .btn{grid-column:1/-1;justify-self:start}
.err{grid-column:1/-1;color:#9B2C3A;font-weight:500;min-height:1em;margin:0}
.note{grid-column:1/-1;font-size:.85rem;color:var(--muted)}
.thanks{display:none;text-align:center;padding:30px 10px}
.formbox.done form{display:none}
.formbox.done .thanks{display:block}
.thanks h3:focus{outline:none}
.thanks .check{width:64px;height:64px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:#E6F3EB;color:var(--sage-ink)}

/* contact */
.contact{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.contact .card{padding:34px}
dl{margin:0;display:grid;gap:16px}
dt{font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;font-weight:600;color:var(--rose-ink)}
dd{margin:4px 0 0}
.hours{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.hours li{display:flex;justify-content:space-between;gap:16px;border-bottom:1px dashed #EAD9DA;padding-bottom:8px}

footer{padding:40px 0 110px;text-align:center;color:var(--muted);font-size:.9rem}
footer strong{font-family:var(--serif);font-size:1.3rem;color:var(--ink);font-weight:600}
.demo{margin-top:8px;font-size:.8rem}

/* phones: a book bar that stays at the bottom */
.bookbar{display:none}
@media (max-width:1023px){
  .hero .wrap{grid-template-columns:1fr;gap:36px}
  .art{justify-self:center;max-width:440px}
  .grid{grid-template-columns:repeat(2,1fr)}
  .book{grid-template-columns:1fr;gap:32px}
}
@media (max-width:767px){
  nav{display:none}
  .hero{padding:40px 0 56px}
  section{padding:64px 0}
  .grid,.contact{grid-template-columns:1fr}
  form{grid-template-columns:1fr}
  .formbox{padding:26px 20px}
  .slot{padding:36px 22px}
  .bookbar{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:30;min-height:54px;box-shadow:0 18px 36px -14px rgba(45,52,54,.45)}
  .bar .btn{display:none}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  *,*::before,*::after{transition:none!important;animation:none!important}
}
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header>
  <div class="wrap bar">
    <a class="logo" href="#top" aria-label="${esc(s.name)} home">${icon('lotus')}${esc(s.name)}</a>
    <nav aria-label="Main"><ul>
      <li><a href="#services">Treatments</a></li>
      <li><a href="#reviews">Reviews</a></li>
      <li><a href="#book">Book</a></li>
      <li><a href="#contact">Contact</a></li>
    </ul></nav>
    <a class="btn btn-gold" href="#book" data-book>Book now</a>
  </div>
</header>

<main id="main">
<section class="hero" id="top">
  <div class="wrap">
    <div>
      <p class="eyebrow">Day spa &middot; ${where}</p>
      <h1>Slow down. Breathe. <em>Feel like yourself again.</em></h1>
      <p class="lead">Massage, facials and body treatments in a quiet, unhurried space, so you leave lighter than you came in.</p>
      <div class="cta">
        <a class="btn btn-gold" href="#book" data-book>Book your visit</a>
        <a class="btn btn-soft" href="#services">See treatments</a>
      </div>
      <ul class="chips" aria-label="What we offer">
        <li>${icon('hands')}Massage</li>
        <li>${icon('drop')}Facials</li>
        <li>${icon('leaf')}Body treatments</li>
      </ul>
    </div>
    <div class="art" aria-hidden="true">
      <div class="blob a"></div><div class="blob b"></div>
      <div class="frame" id="heroFrame" data-src="images/hero.jpg">
        <div class="photo"></div>
        <div class="still"><svg viewBox="0 0 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="100" cy="150" rx="62" ry="16" fill="#FFFFFF" opacity=".75"/>
          <ellipse cx="100" cy="138" rx="50" ry="15" fill="#A8D5BA"/>
          <ellipse cx="100" cy="114" rx="38" ry="13" fill="#E8B4B8"/>
          <ellipse cx="100" cy="94" rx="26" ry="10" fill="#FFFFFF"/>
          <path d="M140 62c-18 2-30 14-30 32 16-2 28-14 30-32z" fill="#A8D5BA" opacity=".9"/>
          <path d="M110 94l22-24" stroke="#3D6B50" stroke-width="2"/>
          <path d="M60 70c10 4 16 12 16 24-10-4-16-12-16-24z" fill="#E8B4B8" opacity=".8"/>
        </svg></div>
        ${s.heroNote ? `<span class="tag">${esc(s.heroNote)}</span>` : ''}
      </div>
      <div class="floating">${icon('leaf')}<div><b>Unhurried time</b><span>Your hour is yours</span></div></div>
    </div>
  </div>
</section>

<section id="services">
  <div class="wrap">
    <div class="head">
      <div><p class="eyebrow">Treatments</p><h2>Choose how you unwind</h2></div>
      <p class="lead">Every treatment starts with a few quiet minutes to settle in and a short chat about what you need today.</p>
    </div>
    <div class="grid">${services}
    </div>
    ${s.servicesAreSample ? `<p class="sample">Sample menu: replace with ${esc(s.name)}'s real treatments, times and prices.</p>` : ''}
  </div>
</section>

<section class="soft-bg" id="reviews">
  <div class="wrap">
    <div class="head" style="justify-content:center;text-align:center">
      <div><p class="eyebrow">Kind words</p><h2>What clients say</h2></div>
    </div>
    ${reviews}
    <div class="again">
      <h3>Ready for your reset?</h3>
      <a class="btn btn-gold" href="#book" data-book>Book your visit</a>
    </div>
  </div>
</section>

<section id="book">
  <div class="wrap book">
    <div>
      <p class="eyebrow">Book</p>
      <h2>Reserve your time</h2>
      <p class="lead" style="margin-top:16px">Tell us what you would like and when suits you. We will contact you to confirm your appointment.</p>
      <ol class="steps">
        <li><b>1</b><span>Pick a treatment and a day that suits you.</span></li>
        <li><b>2</b><span>We contact you to confirm the time.</span></li>
        <li><b>3</b><span>Arrive a few minutes early and let the day go.</span></li>
      </ol>
    </div>
    <div class="card formbox" id="formBox">
      <form id="bookForm" novalidate>
        <label>Name<input name="name" autocomplete="name" required></label>
        <label>Phone<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
        <label class="full">Email <span>(optional)</span><input name="email" type="email" autocomplete="email"></label>
        <label>Treatment
          <select name="service" required>
            <option value="">Choose a treatment</option>${options}
            <option>Not sure yet</option>
          </select>
        </label>
        <label>Preferred day<input name="date" type="date"></label>
        <label class="full">Preferred time
          <select name="time">
            <option>Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option>
          </select>
        </label>
        <label class="full">Anything we should know? <span>(optional)</span><textarea name="notes" placeholder="Pressure you like, areas to avoid, a gift for someone..."></textarea></label>
        <button class="btn btn-gold" type="submit">Request my booking</button>
        <p class="err" id="formErr" role="alert"></p>
        <p class="note" id="demoNote">Demo form: requests are not sent anywhere yet.</p>
      </form>
      <div class="thanks" role="status" aria-live="polite">
        <div class="check"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></div>
        <h3>Thank you. We will be in touch to confirm.</h3>
        <p class="small" style="margin-top:10px">${hasPhone ? `Need us sooner? Call <a href="tel:${tel(s.phone)}">${esc(s.phone)}</a>.` : 'We usually confirm by phone.'}</p>
      </div>
    </div>
  </div>
</section>

<section id="contact" style="padding-top:0">
  <div class="wrap contact">
    <div class="card">
      <p class="eyebrow">Visit</p>
      <h2 style="font-size:2.2rem;margin-bottom:22px">${esc(s.name)}</h2>
      <dl>
        <div><dt>Address</dt><dd>${s.address ? esc(s.address) : ph('Add address')}</dd></div>
        <div><dt>Phone</dt><dd>${hasPhone ? `<a href="tel:${tel(s.phone)}">${esc(s.phone)}</a>` : ph('Add phone')}</dd></div>
        <div><dt>Email</dt><dd>${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ph('Add email')}</dd></div>
      </dl>
      ${mapQ ? `<p style="margin-top:22px"><a class="btn btn-soft" rel="noopener" target="_blank" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(mapQ)}">Get directions</a></p>` : ''}
    </div>
    <div class="card">
      <p class="eyebrow">Opening hours</p>
      ${hours}
    </div>
  </div>
</section>
</main>

<footer>
  <div class="wrap">
    <strong>${esc(s.name)}</strong>${s.city ? ' &middot; ' + esc(s.city) : ''}
    <div class="demo">Demo site by Sharp Basics – sharpbasics.com</div>
  </div>
</footer>

<a class="btn btn-gold bookbar" href="#book" data-book>Book your visit</a>

<script>
/* ---- Booking setup ----
   To connect a real booking service, paste its form URL below (for example a
   Formspree, Basin or Zapier/Make webhook URL that accepts a POST of form data).
   Leave it empty and the form only shows the thank-you message (demo mode). */
var BOOKING = {
  endpoint: '',            // e.g. 'https://formspree.io/f/xxxxxxx'
  redirectTo: ''           // optional: send people to a booking page after submit
};

(function(){
  var form = document.getElementById('bookForm');
  var box = document.getElementById('formBox');
  var err = document.getElementById('formErr');
  var f = form.elements;
  var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  f.date.min = d.toISOString().slice(0, 10);
  if (BOOKING.endpoint) document.getElementById('demoNote').hidden = true;

  /* "Book this" on a treatment picks it in the form */
  document.querySelectorAll('[data-service]').forEach(function(a){
    a.addEventListener('click', function(){ f.service.value = a.getAttribute('data-service'); });
  });
  /* any Book button: focus the first field once the page has scrolled */
  document.querySelectorAll('[data-book],[data-service]').forEach(function(a){
    a.addEventListener('click', function(){ setTimeout(function(){ f.name.focus({preventScroll:true}); }, 450); });
  });
  /* the hero photo shows only if images/hero.jpg exists */
  var fr = document.getElementById('heroFrame'), img = new Image();
  img.onload = function(){ fr.querySelector('.photo').style.backgroundImage = 'url(' + fr.getAttribute('data-src') + ')'; fr.classList.add('loaded'); };
  img.src = fr.getAttribute('data-src');

  form.addEventListener('submit', function(e){
    e.preventDefault();
    err.textContent = '';
    if (!f.name.value.trim()) { err.textContent = 'Please add your name.'; f.name.focus(); return; }
    if (f.phone.value.replace(/\\D/g, '').length < 10) { err.textContent = 'Please add a phone number we can reach you on (10 digits).'; f.phone.focus(); return; }
    if (f.email.value && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(f.email.value)) { err.textContent = 'That email does not look right.'; f.email.focus(); return; }
    if (!f.service.value) { err.textContent = 'Please choose a treatment.'; f.service.focus(); return; }
    var done = function(){
      box.classList.add('done');
      var h = box.querySelector('.thanks h3'); h.setAttribute('tabindex', '-1'); h.focus();
      if (BOOKING.redirectTo) setTimeout(function(){ location.href = BOOKING.redirectTo; }, 1500);
    };
    if (!BOOKING.endpoint) { done(); return; }
    var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending...';
    fetch(BOOKING.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function(r){ if (!r.ok) throw 0; done(); })
      .catch(function(){ btn.disabled = false; btn.textContent = 'Request my booking'; err.textContent = 'Sorry, that did not send. Please try again in a moment.'; });
  });
})();
</script>
</body>
</html>
`;
}

for (const s of SPAS) {
  const dir = path.join(__dirname, '..', s.slug);
  fs.mkdirSync(path.join(dir, 'images'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(s));
  const keep = path.join(dir, 'images', 'README.txt');
  if (!fs.existsSync(keep)) fs.writeFileSync(keep, 'Put the spa\'s own hero photo here as hero.jpg (landscape or square, about 1200px). It shows inside the soft frame; without it the drawn stones show.\n');
  console.log('built', s.slug);
}
