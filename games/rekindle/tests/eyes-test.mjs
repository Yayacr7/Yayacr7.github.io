// Close-ups in the real scenes: is the best model on screen, is the face lit from a side, and do eyes keep their own colour in blue light?
// node tests/eyes-test.mjs [from] [to]     reads the pixels of the iris out of a real frame.
import { open } from '../tools/film.mjs';
const SHOTS = [['S2', 29.9, 'MICAHC', 'brown'], ['S3', 23.4, 'NADIA', 'brown'], ['S3', 66, 'NADIA', 'brown'], ['S4', 34, 'CRANE', 'blue'], ['S5', 31, 'THEO', 'green'], ['S6', 29, 'MICAH', 'brown'], ['S7', 27, 'MICAH', 'brown'], ['S8', 23.5, 'NADIA', 'brown']].slice(+(process.argv[2] ?? 0), +(process.argv[3] ?? 99));
const W = 1280, H = 720, g = await open({ width: W, height: H, quality: 'high' }); let bad = 0; const ok = (v, t, more = '') => { console.log(v ? 'ok  ' : 'BAD ', t, more); if (!v) bad++; };
for (const [id, t, who, colour] of SHOTS) {
  const r = await g.p.evaluate(async ([id, t, who]) => {
    const g = rekindle, i = g.story.steps.findIndex((s) => s.scene === id); if (g.i !== i || !g.scene || g.scene.t > t) g.begin(i); g.blind = true; const idle = async () => { while (g.shooting) await new Promise((r) => setTimeout(r, 5)); }; await idle();
    while (g.scene && g.scene.t < t - 1.2) { await idle(); g.tick(.05); } g.blind = false; for (let k = 0; k < 10; k++) { g.tick(k < 9 ? .125 : 1 / 60); g.stage.cut = k < 6; await new Promise((r) => setTimeout(r, 60)); }
    const p = Object.values(g.scene.cast).find((p) => p.who === who || who === 'MICAHC' && p.who.startsWith('MICAH')), cam = g.stage.camera, drawn = (n) => { let v = false; p.group.traverse((o) => { if (o.name === n && o.visible) v = true; }); return v; };
    const eyes = ['eyeL', 'eyeR'].map((n) => { const b = p.B[n], c = b.getWorldPosition(p.position.clone()), f = p.position.clone().set(1, 0, 0).transformDirection(b.matrixWorld), at = (q) => { const v = q.clone().project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }, front = c.clone().addScaledVector(f, .0105), up = p.position.clone().set(0, 1, 0).transformDirection(cam.matrixWorld); return { at: at(front), r: Math.abs(at(front.clone().addScaledVector(up, .0058))[1] - at(front)[1]), seen: f.dot(cam.position.clone().sub(c).normalize()) }; });
    return { eyes, hero: drawn('hairhero'), plain: drawn('hair'), who: p.who };
  }, [id, t, who]);
  const shot = (await g.p.screenshot()).toString('base64'), img = { data: await g.p.evaluate(async (b) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }, shot).then((o) => Object.values(o)) }, e = r.eyes.sort((a, b) => b.seen - a.seen)[0], X = e.at[0] * W, Y = e.at[1] * H, R = e.r * H, s = [0, 0, 0]; let n = 0;
  for (let y = Math.floor(Y - R); y <= Y + R; y++) for (let x = Math.floor(X - R); x <= X + R; x++) { const d = Math.hypot(x - X, y - Y) / R, o = (y * W + x) * 4, q = [0, 1, 2].map((k) => img.data[o + k]); if (d < .45 || d > .85 || y < Y - R * .3 || Math.max(...q) > 170) continue; /* the ring between pupil and white, below the lid, without the glint */ q.forEach((v, k) => { s[k] += v; }); n++; }
  const c = s.map((v) => Math.round(v / n)), warm = (c[0] - c[2]) / Math.max(...c);
  ok(r.hero && !r.plain, `${id} ${t}: ${r.who} is drawn with the close-up hair`); ok(n > 8 && (colour === 'brown' ? warm > .30 : colour === 'blue' ? warm < .05 : c[1] >= c[2]), `${id} ${t}: ${r.who}'s eyes are still ${colour}`, `rgb ${c} from ${n} points`);
}
ok(!g.errors.filter((e) => !/deprecated/.test(e)).length, 'no errors', g.errors.join(' ')); await g.close(); console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
