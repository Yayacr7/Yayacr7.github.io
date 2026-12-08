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

  // Square icon: a monster in the Glow Lab (deep violet, lit by a lime cauldron glow).
  const iconData = (size, pad, monster) => page.evaluate(([size, pad, monster]) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size * 0.42, 0, size / 2, size * 0.5, size * 0.75);
    g.addColorStop(0, '#4B2FA0'); g.addColorStop(0.55, '#1A1240'); g.addColorStop(1, '#0E0A24');
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    const glow = x.createRadialGradient(size / 2, size * 0.62, 0, size / 2, size * 0.62, size * 0.45);
    glow.addColorStop(0, 'rgba(139,234,78,0.45)'); glow.addColorStop(1, 'rgba(139,234,78,0)');
    x.fillStyle = glow; x.fillRect(0, 0, size, size);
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
    // Twilight sky from the title screen, with a soft glow behind the logo.
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#140E38'); g.addColorStop(0.45, '#2E1C78'); g.addColorStop(0.78, '#7A2FA8'); g.addColorStop(1, '#FF8A7A');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const lg = x.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, Math.max(w, h) * 0.45);
    lg.addColorStop(0, 'rgba(185,139,255,0.45)'); lg.addColorStop(1, 'rgba(185,139,255,0)');
    x.fillStyle = lg; x.fillRect(0, 0, w, h);
    const ids = ['fire', 'water', 'steam_puff', 'spark_bat', 'mud_buddy', 'raindrop', 'earth', 'air'].filter(id => MM.MONSTERS[id]);
    const spots = w / h < 1.5 ? [[0.04, 0.04], [0.76, 0.04], [0.02, 0.74], [0.8, 0.74], [0.27, 0.76], [0.55, 0.76]] : [[0.07, 0.1], [0.8, 0.08], [0.03, 0.69], [0.84, 0.69], [0.22, 0.71], [0.62, 0.71]];
    spots.forEach((p, i) => { const s = h * 0.3; x.drawImage(MM.Render.canvas(MM.MONSTERS[ids[i % ids.length]], s, { plain: true }), Math.min(p[0] * w, w - s - 8), Math.min(p[1] * h, h - s - 4), s, s); });
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 ' + Math.round(h * 0.17) + 'px Fredoka, sans-serif';
    // The game's 3-layer logo: dark depth below, then a gradient face.
    const word = (t, y, stops) => {
      const fs = h * 0.17, d = fs * 0.07;
      x.lineJoin = 'round'; x.lineWidth = fs * 0.28; x.strokeStyle = '#2A0F5C'; x.fillStyle = '#2A0F5C';
      x.strokeText(t, w / 2, y + d); x.fillText(t, w / 2, y + d);
      const fg = x.createLinearGradient(0, y - fs * 0.45, 0, y + fs * 0.45);
      stops.forEach((c, i) => fg.addColorStop(i / (stops.length - 1), c));
      x.fillStyle = fg; x.fillText(t, w / 2, y);
    };
    word('MIX', h * 0.32, ['#F4FFD0', '#B8FF5C', '#3FD46A']);
    word('MONSTERS', h * 0.5, ['#FFFFFF', '#FFF3B0', '#FFB82E']);
    x.fillStyle = '#FFFFFF';
    const line = 'Mix monsters. Discover 200. Learn a real fact with each.';
    if (w / h < 1.5) { // narrow cover: two lines
      x.font = '600 ' + Math.round(w * 0.045) + 'px Fredoka, sans-serif';
      x.fillText('Mix monsters. Discover 200.', w / 2, h * 0.63); x.fillText('Learn a real fact with each.', w / 2, h * 0.7);
    } else { x.font = '600 ' + Math.round(h * 0.055) + 'px Fredoka, sans-serif'; x.fillText(line, w / 2, h * 0.635); }
    return c.toDataURL('image/png');
  }, [w, h]);
  await save('cover-1200x630.png', await cover(1200, 630));
  await save('itch-cover-630x500.png', await cover(630, 500));
  await browser.close();
})();
