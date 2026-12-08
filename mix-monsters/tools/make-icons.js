/* Renders the app icons and the share picture from the game's own monster
   drawing code, so the art always matches the game. No AI-generated art.
   Run from the repo root with a local server on port 8765:
     python3 -m http.server 8765 &   node mix-monsters/tools/make-icons.js   */
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'icons');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:8765/mix-monsters/index.html');
  await page.waitForFunction(() => window.MM && MM.Render);
  await page.evaluate(() => document.fonts.ready);

  // Square icon: a monster on the game's purple-to-pink background.
  const iconData = (size, pad, monster) => page.evaluate(([size, pad, monster]) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, size, size); g.addColorStop(0, '#7b4dff'); g.addColorStop(1, '#ff4fa3');
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.arc(size / 2, size * 0.56, size * 0.38, 0, Math.PI * 2); x.fill();
    const m = MM.MONSTERS[monster];
    const mc = MM.Render.canvas(m, Math.round(size * (1 - pad * 2)), { plain: true });
    x.drawImage(mc, size * pad, size * pad, size * (1 - pad * 2), size * (1 - pad * 2));
    return c.toDataURL('image/png');
  }, [size, pad, monster]);

  const save = async (name, dataUrl) => {
    require('fs').writeFileSync(path.join(OUT, name), Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log('wrote icons/' + name);
  };
  await save('icon-512.png', await iconData(512, 0.12, 'fire'));
  await save('icon-192.png', await iconData(192, 0.12, 'fire'));
  await save('apple-touch-icon.png', await iconData(180, 0.12, 'fire'));
  await save('icon-maskable-512.png', await iconData(512, 0.2, 'fire')); // safe zone for Android masks
  await save('favicon-32.png', await iconData(32, 0.04, 'fire'));

  // Share / itch.io cover picture (1200x630; itch covers are 630x500, made below).
  const cover = (w, h) => page.evaluate(([w, h]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffe7f3'); g.addColorStop(1, '#dff1ff');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const ids = ['fire', 'water', 'steam_puff', 'spark_bat', 'mud_buddy', 'raindrop', 'earth', 'air'].filter(id => MM.MONSTERS[id]);
    const spots = w / h < 1.5 ? [[0.04, 0.04], [0.76, 0.04], [0.02, 0.74], [0.8, 0.74], [0.27, 0.76], [0.55, 0.76]] : [[0.07, 0.12], [0.8, 0.08], [0.05, 0.6], [0.84, 0.68], [0.25, 0.7], [0.6, 0.7]];
    spots.forEach((p, i) => { const s = h * 0.3; x.drawImage(MM.Render.canvas(MM.MONSTERS[ids[i % ids.length]], s, { plain: true }), Math.min(p[0] * w, w - s - 8), Math.min(p[1] * h, h - s - 4), s, s); });
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 ' + Math.round(h * 0.17) + 'px Fredoka, sans-serif';
    x.lineWidth = h * 0.025; x.strokeStyle = '#2b1d3a'; x.lineJoin = 'round';
    x.strokeText('MIX', w / 2, h * 0.32); x.fillStyle = '#ff4fa3'; x.fillText('MIX', w / 2, h * 0.32);
    x.strokeText('MONSTERS', w / 2, h * 0.5); x.fillStyle = '#7b4dff'; x.fillText('MONSTERS', w / 2, h * 0.5);
    x.fillStyle = '#2b1d3a';
    const line = 'Mix monsters. Discover 200. Learn a real fact with each.';
    if (w / h < 1.5) { // narrow cover: two lines
      x.font = '600 ' + Math.round(w * 0.045) + 'px Fredoka, sans-serif';
      x.fillText('Mix monsters. Discover 200.', w / 2, h * 0.63); x.fillText('Learn a real fact with each.', w / 2, h * 0.7);
    } else { x.font = '600 ' + Math.round(h * 0.055) + 'px Fredoka, sans-serif'; x.fillText(line, w / 2, h * 0.66); }
    return c.toDataURL('image/png');
  }, [w, h]);
  await save('cover-1200x630.png', await cover(1200, 630));
  await save('itch-cover-630x500.png', await cover(630, 500));
  await browser.close();
})();
