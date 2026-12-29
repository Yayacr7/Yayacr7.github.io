// Micah's three sets of models in the running game: the close-up set near the lens, the light one far away, never two bodies at once and never none.
// node tests/closeup-test.mjs
import { open } from '../tools/film.mjs'; let bad = 0; const ok = (v, t, more = '') => { console.log(v ? 'ok  ' : 'BAD ', t, more === '' ? '' : JSON.stringify(more)); if (!v) bad++; };
const film = (g) => g.p.evaluate(async () => {
  const g = rekindle, out = { best: 0, near: 0, far: 0, wrong: [], frames: 0, closest: 9 }; g.blind = true;
  for (const id of ['m5_name', 'm2_nadia']) {
    g.begin(id); const c = g.scene, m = c.cast.MICAH, cam = g.stage.camera; if (!m) continue; const by = (n) => { let r = null; m.group.traverse((o) => { if (o.name === n) r = o; }); return r; }, drawn = (o) => !!o && o.visible && (o.layers.mask & 1) === 1;
    g.tick(1 / 60); while (g.shooting) await new Promise((r) => setTimeout(r, 5)); // the first tick draws the comic panels, not the film
    for (const s of c.sc.shots) { const t = s.start + (s.end - s.start) * .5; while (g.shooting) await new Promise((r) => setTimeout(r, 5)); if (c.t < t) { c.t = t - 1 / 30; g.tick(1 / 30); } if (g.scene !== c || !m.group.visible) continue;
      const d = m.group.position.distanceTo(cam.position) / (.577 / Math.tan(cam.fov * Math.PI / 360)), on = ['bodyhero', 'body', 'bodyfar'].map((n) => drawn(by(n))), hair = ['hairhero', 'hair', 'hairfar'].map((n) => drawn(by(n))); out.frames++;
      if (on.filter(Boolean).length !== 1 || hair.filter(Boolean).length !== 1) out.wrong.push([id, +t.toFixed(1), +d.toFixed(1), on, hair]); if (on[0]) { out.best++; out.closest = Math.min(out.closest, d); } else if (on[1]) out.near++; else out.far++; if (on[0] && d > 3.5 || !on[0] && by('bodyhero') && d < 2.9) out.wrong.push(['swap', id, +d.toFixed(2)]); }
  }
  return out; });
const [hi, lo] = await Promise.all([open({ width: 480, height: 270, quality: 'medium' }), open({ width: 480, height: 270, quality: 'low' })]);
const a = await film(hi), b = await film(lo); console.log(a, b);
ok(a.frames > 8 && !a.wrong.length, 'in every shot exactly one body and one head of hair is drawn', a.wrong); ok(a.best > 0, 'close shots use the close-up set', a.best);
ok(b.frames > 8 && !b.wrong.length, 'the same on Low', b.wrong); ok(b.best === 0, 'and Low never loads the close-up set', b.best);
for (const g of [hi, lo]) { const e = g.errors.filter((x) => !/TempNode/.test(x)); if (e.length || g.outside.length) { bad++; console.log(e, g.outside); } await g.close(); }
console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
