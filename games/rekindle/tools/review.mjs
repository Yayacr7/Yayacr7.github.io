// The review pictures: the same places and cameras every time, so two builds can be laid side by side.
// node tools/review.mjs OUT_DIR [quality] [names...]
import fs from 'node:fs'; import { open } from './film.mjs';
const [out, quality = 'high', ...names] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
/** fly: where he is, where he is going (m/s) and how the camera sits behind him. scene: a second of a scene. */
export const SHOTS = {
  golden: { fly: [-250, 150, 330], v: [30, -3, -34], pitch: .12 }, canyon: { fly: [-60, 95, 160], v: [4, 0, -36], pitch: .06 }, river: { fly: [-1010, 6, 520], v: [6, 0, -42], pitch: .10 },
  cloud: { fly: [-150, 640, 700], v: [-34, 2, -8], pitch: .10 }, climb: { fly: [-180, 400, 240], v: [-6, 40, -4], pitch: -.7 }, hover: { fly: [-20, 38, 0], v: [0, 0, 0], pitch: .15 },
  night: { scene: 'm3_crane', t: 24 }, roof: { scene: 'm2_nadia', t: 40 }, face: { scene: 'm5_name', t: 30 },
};
const g = await open({ width: 1280, height: 720, quality });
for (const [n, s] of Object.entries(SHOTS)) {
  if (names.length && !names.includes(n)) continue; const t0 = Date.now();
  await g.p.evaluate(async (s) => {
    const g = rekindle, wait = async () => { while (g.shooting) await new Promise((r) => setTimeout(r, 5)); };
    if (s.scene) { g.begin(s.scene); g.blind = true; await wait(); for (let i = 0; g.scene && g.scene.t < s.t && i < 4000; i++) { await wait(); g.tick(1 / 20); } g.blind = false; for (let i = 0; i < 4; i++) { await wait(); g.tick(1 / 60); } }
    else {
      g.free(); g.hunter.on(false); g.blind = true; const P = g.player, V = P.p.constructor, I = g.input; I.poll = () => {}; I.stick = s.v.some(Boolean) ? [0, 1] : [0, 0]; I.fast = s.v.some(Boolean); P.reset(new V(...s.fly), Math.atan2(-s.v[2], s.v[0])); P.cam.pitch = s.pitch; P.cam.yaw = P.yaw; P.ground = false; P.startFly(); P.fly.t = 5; P.fly.leap = 9; P.fly.burst = 1.2; P.fly.fast = I.fast;
      for (let i = 0; i < 40; i++) { P.p.set(...s.fly); P.v.set(...s.v); P.energy = 100; g.tick(1 / 30); I.end(); } g.stage.cut = true; g.blind = false; for (let i = 0; i < 4; i++) { P.p.set(...s.fly); P.v.set(...s.v); g.tick(1 / 60); I.end(); }
    }
  }, s); await g.shot(`${out}/${n}.png`); console.log(n, Date.now() - t0, 'ms');
}
console.log(g.errors); await g.close();
