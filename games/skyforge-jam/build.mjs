/* Builds Skyforge Champions: Jam Edition into games/skyforge-jam/dist from
   the main game at the repo root (index.html + vendor/three). The main game
   is not changed. Run from the repo root:  node games/skyforge-jam/build.mjs
   What it does:
   - swaps the 332-champion roster for the original roster in roster.mjs
     (base-game ids reused only for move code are renamed);
   - swaps the story for the original story, removes the owner movie,
     online play (it needs an outside server) and every arena, menu or news
     line that names someone else's character, brand or a real person;
   - then scans the result for every base-game champion name and real name,
     and fails if any is still there. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'fs';
import { ROSTER, STORY, SKIN } from './roster.mjs';
import { createRequire } from 'module';
const esbuild = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild');

const ROOT = new URL('../../', import.meta.url).pathname;
/* two editions: the OpenGame jam copy (dist/) and, with --site, Skyforge Supers
   on the website at /supers/ (all modes kept, including online play) */
const SITE = process.argv.includes('--site');
const HERE = new URL('./', import.meta.url).pathname;
const OUT = SITE ? ROOT + 'supers/' : HERE + 'dist/';
let s = readFileSync(ROOT + 'index.html', 'utf8');
/* the main game dropped the Skyforge name (Dec 13); these editions keep it */
for (const [a, b] of [["<h1>Champions</h1>", "<h1>Skyforge Champions</h1>"], ["new in Champions", "new in Skyforge Champions"],
  ["added to Champions.", "added to Skyforge Champions."], ["Champions goes 3D", "Skyforge goes 3D"],
  ["Yes! Champions is free", "Yes! Skyforge Champions is free"], ["built Champions,", "built Skyforge Champions,"],
  ["'THE SKY ARENA IS YOURS'", "'THE SKYFORGE IS YOURS'"]]) s = s.split(a).join(b);
const original = s;

function rep(a, b, n = 1) {
  const c = s.split(a).length - 1;
  if (c !== n) throw new Error('expected ' + n + ' got ' + c + ': ' + a.slice(0, 90));
  s = s.split(a).join(b);
}
function between(start, end) {
  const a = s.indexOf(start); if (a < 0) throw new Error('missing ' + start);
  const b = s.indexOf(end, a + start.length); if (b < 0) throw new Error('missing end ' + end);
  return [a, b];
}

/* ---------- the roster ---------- */
const [ha, hb0] = between('var HEROES=[', '\n  ];');
const hb = hb0 + '\n  ];'.length;
const SK = o => o;
const BASE = eval(s.slice(ha + 'var HEROES='.length, hb));
const byId = {}; BASE.forEach(h => { byId[h.id] = h; });
const byTrait = {};
BASE.forEach(h => { const t = h.trait || {}; const k = t.kind + (t.fx ? ':' + t.fx : ''); if (!byTrait[k]) byTrait[k] = h; });

const lerp = (a, b, k) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const dark = c => lerp(c, '#000000', 0.45);
const COSTS = [0, 7500, 16000];
const J = JSON.stringify;

function heroSrc(R) {
  const T = R.as ? byId[R.as] : byTrait[R.from];
  if (!T) throw new Error('no template for ' + R.id);
  const trait = Object.assign({}, T.trait, { name: R.trait[0], desc: R.trait[1] });
  const sk = SKIN[R.skin];
  const skins = R.skins.map(([name, suit, trim, acc, hair], i) => {
    const o = { name, suit, suitLo: dark(suit), trim, trimLo: dark(trim), boot: dark(acc), hair,
      skin: sk[0], skinLo: sk[1] };
    if (i) o.cost = COSTS[i];
    if (R.as === 'superman' || R.as === 'batman' || R.cape) { o.cape = acc; o.capeLo = dark(acc); }
    return 'SK(' + J(o) + ')';
  });
  const extra = R.bracers ? ',bracers:true' : '';
  return '    {id:' + J(R.id) + ',name:' + J(R.name) + ',real:"",cls:' + J(R.cls) + ',\n' +
    '     emblem:' + J(R.emblem) + ',head:' + J(R.head) + ',rar:' + J(R.rar) + extra + ',\n' +
    '     trait:' + J(trait) + ',\n' +
    '     pow:' + T.pow + ',tough:' + T.tough + ',spd:' + T.spd + ',superName:' + J(R.sup[0]) + ',\n' +
    '     superDesc:' + J(R.sup[1]) + ',\n     skins:[\n       ' + skins.join(',\n       ') + '\n     ]}';
}
s = s.slice(0, ha) + 'var HEROES=[\n' + ROSTER.map(heroSrc).join(',\n') + '\n  ];' + s.slice(hb);

/* base-game ids whose move code is reused get the new ids */
const RENAME = {};
ROSTER.filter(r => r.as).forEach(r => { RENAME[r.as] = r.id; });

/* ---------- the story: original chapters ---------- */
{
  const [a, b0] = between('var STORY=[', '\n  ];');
  const b = b0 + '\n  ];'.length;
  s = s.slice(0, a) + 'var STORY=' + J(STORY, null, 1).replace(/\n/g, '\n  ') + ';' + s.slice(b);
}
/* ---------- the owner movie: gone (its cast is someone else's) ---------- */
{
  const [a, b0] = between("var MOVIE_TITLE=", 'var MOVIE=[');
  s = s.slice(0, a) + "var MOVIE_TITLE='';\n  var MOVIE_CAST=[];\n  " + s.slice(b0);
  const [c, d0] = between('var MOVIE=[', '\n  ];');
  s = s.slice(0, c) + 'var MOVIE=[];' + s.slice(d0 + '\n  ];'.length);
}

/* ---------- arenas: original names ---------- */
const ARENA = { metropolis: ['noon', 'Noon Rooftops'], gotham: ['harbor', 'Midnight Harbor'],
  themyscira: ['coast', 'Marble Coast'], apokolips: ['ember', 'Ember Pits'], watchtower: ['orbit', 'Orbital Ring'] };
for (const [from, [id, name]] of Object.entries(ARENA)) {
  s = s.replace(new RegExp("(['\"])" + from + "\\1", 'g'), "$1" + id + "$1");
  s = s.replace(new RegExp("(id:'" + id + "',name:')[^']*'"), "$1" + name + "'");
}

/* ---------- page text ---------- */
{
  const [a, b] = between('<p class="sub">Three hundred and thirty-two characters', '</p>');
  s = s.slice(0, a) + '<p class="sub">' + ROSTER.length + ' original champions battle on a platform four miles above the clouds, all in boxing gloves. Every win pays experience, every third win is a free level, and missions pay out credits on top. Spend them on training, new versions of your champion and forging their armour from plain steel to blazing gold. Climb the eight-chapter story to face the Forgemaster himself.' + s.slice(b);
}
{
  const [a, b] = between('<div class="wngrid">', '\n      </div>\n');
  s = s.slice(0, a) + '<div class="wngrid">\n' +
    '        <div class="wn"><span class="wi">⚒️</span><div><b class="wt">' + (SITE ? 'Skyforge Supers' : 'Jam Edition') + '</b><p>' + ROSTER.length + ' <b>original champions</b> made for this game, each with their own trait, super move and three looks, plus an original <b>eight-chapter story</b> on the Skyforge.</p><button class="btn ghost" data-go="fight">Fight</button></div></div>\n' +
    '        <div class="wn"><span class="wi">🧑</span><div><b class="wt">3D champions</b><p>Faces and hair modelled in Blender, expressions that react to the fight, film-style lighting, and a camera director with a face-off, hero shots for supers and a slow-motion knockout replay.</p></div></div>\n' +
    '        <div class="wn"><span class="wi">🎮</span><div><b class="wt">Four buttons</b><p><b>Punch, Kick, Jump</b> and <b>Power</b>. Your champion blocks on their own. Keyboard, touch and gamepad all work.</p></div></div>\n' +
    s.slice(b);
}
/* other lines that named someone else's characters */
const TEXT = [
  ["'Lexcorp Trooper'", "'Forge Sentry'"], ["'Lexcorp Security'", "''"], ["'Warsuit Trooper'", "'Forge Sentry'"],
  ["'Warsuit Plating'", "'Sentry Plating'"], ["'Lexcorp plating turns most of a hit aside'", "'Forge plating turns most of a hit aside'"],
  ["'Lexcorp Green'", "'Sentry Green'"], ["m.h.name='Lexcorp Trooper '", "m.h.name='Forge Sentry '"],
  ["guardEntrance(m,'LEXCORP SECURITY')", "guardEntrance(m,'FORGE SENTRIES')"],
  ["['Filmed on location','Gotham · Metropolis · Themyscira'],['','The Watchtower · Apokolips · The Sky Arena'],", "['Filmed on location','The Skyforge'],"],
  ["Try Superman or Batman, or pick", "Try Grimsby Holt or Rook Tannery, or pick"],
  ["'All ten chapters are beaten.", "'All eight chapters are beaten."], ["+'your first day and chapter ten is not.", "+'your first day and chapter eight is not."],
  ["'shazam'", "'bolt2'"], ["'spider'", "'web8'"], ["'Warsuit Volley'", "'Sentry Volley'"],
  ["where:'The Amazon coast'", "where:'A sunlit marble shore'"]
];
for (const [a, b] of TEXT) { if (!s.includes(a)) throw new Error('missing text: ' + a); s = s.split(a).join(b); }
const firstName = ROSTER[0].name;
s = s.replace(/(<p class="dname" id="dName">)[^<]*/, '$1' + firstName + ' ');
s = s.replace(/(<span id="vName">)[^<]*/, '$1' + firstName);
s = s.replace(/\|\| \(h\.pixar&&'pixar'\.indexOf\(q\)===0\)/, '');
s = s.replace(/Everything the warsuit carries/i, 'Everything the sentry carries');
if (!SITE) {
/* the game frame allows no browser dialogs: confirm with a second tap instead */
function tapTwice(btn) {
  return "var _b=$('" + btn + "');if(!_b._armed){_b._armed=1;_b._t=_b.textContent;_b.textContent='Tap again to confirm';" +
    "setTimeout(function(){_b._armed=0;_b.textContent=_b._t;},3500);return;}_b._armed=0;_b.textContent=_b._t;";
}
{
  const re1 = /if\(!window\.confirm\('Max out all '[^;]*\)\) return;/;
  const re2 = /if\(!window\.confirm\('Start again\? This wipes[^;]*\)\) return;/;
  if (!re1.test(s) || !re2.test(s)) throw new Error('confirm dialogs not found');
  s = s.replace(re1, tapTwice('bMaxAll')).replace(re2, tapTwice('bWipe'));
  if (/window\.(confirm|alert|prompt)\(/.test(s)) throw new Error('a browser dialog is still called');
}
/* the online leaderboard (never set up) and online play are not in this edition: no outside addresses */
s = s.replace("'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='", "''");
s = s.replace("s.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';", "s.src='';");
/* online play needs an outside matchmaking server: not in this edition */
rep('<section class="sec" id="onlineSec">', '<section class="sec" id="onlineSec" hidden style="display:none">');
} else {
  /* same website as the main game: its own save slot and its own online rooms */
  s = s.replace(/skyforge\.(forgeVoice|gfx|lb|owner|seenNew|sort|tab|v1)\b/g, 'skysupers.$1');
  rep("NET_PREFIX='skyforge-v1-'", "NET_PREFIX='skysupers-v1-'");
  rep("'vendor/three/three-skyforge.min.js?v=3'", "'../vendor/three/three-skyforge.min.js?v=3'");
}

/* ---------- tables keyed by base-game champions: drop the ones not in this roster ---------- */
const keptIds = new Set(ROSTER.map(r => r.id));
/* ids that are also ordinary keys elsewhere (style names, effect kinds, arena ids) stay */
const PROTECT = new Set(['speed', 'power', 'kick', 'boxer', 'wrestle', 'brawl', 'martial', 'heat', 'smoke', 'sonic', 'impact', 'super', 'sky', 'neon']);
const dropIds = BASE.map(h => h.id).filter(id => !keptIds.has(id) && !RENAME[id] && !PROTECT.has(id));
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const id of dropIds) {
  // id:{...} (flat object entries) and 'id':[...] / 'id':value entries
  s = s.replace(new RegExp('([{,]\\s*)[\'"]?' + esc(id) + '[\'"]?:\\{[^{}]*\\}(\\s*,)?', 'g'), '$1');
  s = s.replace(new RegExp('([{,]\\s*)[\'"]' + esc(id) + '[\'"]:\\[[^\\[\\]]*\\](\\s*,)?', 'g'), '$1');
  s = s.replace(new RegExp('([{,]\\s*)[\'"]?' + esc(id) + '[\'"]?:(-?[0-9.]+|true|false|[\'"][^\'"]*[\'"])(\\s*,)?', 'g'), '$1');
}
for (const id of dropIds) {
  s = s.replace(new RegExp('[A-Za-z_$][\\w$]*\\.' + esc(id) + '=\\{[^{}]*\\}[,;]?', 'g'), '');
  s = s.replace(new RegExp('[A-Za-z_$][\\w$]*\\.' + esc(id) + "=(['\"])[^'\"]*\\1[,;]?", 'g'), '');
  s = s.replace(new RegExp("[A-Za-z_$][\\w$.]*\\.id===(['\"])" + esc(id) + '\\1', 'g'), 'false');
}
s = s.replace(/,(\s*[}\]])/g, '$1');

/* ---------- strip comments: minify every inline script (names kept) ---------- */
s = s.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => {
  if (code.length < 200) return m;
  const r = esbuild.transformSync(code, { minifyWhitespace: true, minifySyntax: true, legalComments: 'none', target: 'es2018' });
  return '<script>' + r.code + '</script>';
});
/* rename after minifying, so no comment sits between a key and its object */
for (const [from, to] of Object.entries(RENAME)) {
  s = s.replace(new RegExp("(['\"])" + from + "\\1", 'g'), "$1" + to + "$1");
  s = s.replace(new RegExp('([{,]\\s*)' + from + ':', 'g'), '$1' + to + ':');
}
/* jam-only page details: title, no celebrity filter, plainer search hint */
s = s.replace(',{k:"celeb",n:"\\u2B50 Icons",c:"#FFD46B"}', '');
s = s.replace('Search — name, real name or type', 'Search — name or type');
s = s.replace(/<title>[^<]*<\/title>/, '<title>' + (SITE ? 'Skyforge Supers' : 'Skyforge Champions') + '</title>');
writeFileSync(HERE + '.jam-stage.html', s);

/* ---------- the scan: no base-game champion, real name or franchise word left ---------- */
const keep = new Set(ROSTER.map(r => r.name.toLowerCase()));
const words = new Set();
BASE.forEach(h => { [h.name, h.real].forEach(n => { if (n && n.length > 3 && !keep.has(n.toLowerCase())) words.add(n); });
  (h.skins || []).forEach(k => { if (k.name && k.name.length > 3) words.add(k.name); }); });
['Superman', 'Batman', 'Gotham', 'Metropolis', 'Krypton', 'Kryptonian', 'Luthor', 'Marvel', 'Avengers', 'Justice League',
 'Themyscira', 'Apokolips', 'Watchtower', 'Amazon', 'Wakanda', 'Pixar', 'Disney', 'Nintendo', 'Pokemon', 'Pokémon', 'Naruto',
 'Dragon Ball', 'One Piece', 'Spider-Man', 'Joker', 'Hulk', 'Thanos', 'Doomsday', 'Wonder Woman', 'The Flash'].forEach(w => words.add(w));
const lower = s.toLowerCase();
const generic = /^(speed|water|legendary|trunks|blindfold|cyborg|shields|the star|storm|vision|beast|rogue|raven|robin|venom|cyclops|comic classic|classic|black suit|film suit|film armour|retro|gold|golden|white|red|blue|green|black|shadow|winter|stealth|armour|armor|classic suit|.{0,4})$/i;
const hits = [];
for (const w of words) {
  if (generic.test(w)) continue;
  const re = new RegExp('(^|[^a-z0-9])' + w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)');
  const m = re.exec(lower);
  if (m) hits.push(w + ' @' + lower.slice(Math.max(0, m.index - 50), m.index + w.length + 40).replace(/\s+/g, ' '));
}
writeFileSync(HERE + '.jam-hits.txt', hits.join('\n'));
console.log('roster', ROSTER.length, 'scan words', words.size, 'hits', hits.length);
if (hits.length) { console.log(hits.slice(0, 40).join('\n')); process.exitCode = 1; }
else {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(OUT + 'index.html', s);
  if (!SITE) { mkdirSync(OUT + 'vendor/three', { recursive: true });
    copyFileSync(ROOT + 'vendor/three/three-skyforge.min.js', OUT + 'vendor/three/three-skyforge.min.js'); }
  console.log('wrote', OUT);
}
