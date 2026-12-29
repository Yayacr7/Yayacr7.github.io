// 0.1 "Trillions" (one continuous shot) and 0.2 "Bit of What?"
import * as THREE from 'three';
const V = THREE.Vector3;
export function* opening(c, M, film, sound) {
  const { bit, gran, dot, home, cave } = M, fl = (x, z) => M.floor(x, z) ?? -7, H = [0, 0, 1.5], hy = fl(H[0], H[2]) + 1.05, S = .78; sound.mode = 'marrow';
  home.position.set(H[0], hy + .2, H[2]); home.scale.setScalar(S); home.rotation.y = 0; const top = hy + .2 + .1;
  const gp = [2.9, 0, -2.6], gy = fl(gp[0], gp[2]) + 2.0; gran.obj.position.set(gp[0], gy, gp[2]); gran.obj.rotation.y = -.42; gran.emote('shut').pose('idle', 30); gran.obj.visible = true; gran.look(null); gran.glow = 1;
  bit.obj.visible = true; bit.obj.scale.setScalar(1); bit.obj.position.set(H[0], top - .55, H[2]); bit.obj.rotation.set(0, 0, 0); bit.emote('shut').pose('tuck'); bit.look(null); bit.glow = .3; dot.obj.visible = false; M.roll.count = 0; M.wind = 0;
  const bp = bit.obj.position, B = (dx, dy, dz) => () => [bp.x + dx, bp.y + dy, bp.z + dz];
  film.u.fade.value = 1; c.go(c.tween(2.6, k => film.u.fade.value = 1 - k));
  const cam = c.go(c.track([ // ---- the one shot
    [0, [-2.5, 1.6, 21], [0, -1.5, 0], 46, .05], [4.5, [-2.2, -1.2, 13.5], [.6, -3.4, 0], 46, .02], [8.5, [1.7, hy + 2.3, 8.2], [0, hy + .4, 1], 42, 0], [12, [.8, hy + 1.15, 5.9], [0, hy + .65, 1.5], 36, 0], [16, [.25, hy + 1.35, 5.1], [0, hy + 1.0, 1.5], 34, 0],
    [19.4, [-.5, hy + .9, 5.9], [0, hy + .75, 2.0], 38, 0], [21, [-.9, hy + .35, 6.6], B(0, .1, 0), 38, 0], [25.5, [-1.1, hy + .2, 6.3], B(0, .15, 0), 34, 0], [31.5, [-1.5, hy + .5, 7.2], B(.3, .1, 0), 38, 0], [35.5, [.9, hy + .8, 6.2], [2.1, hy + .5, -.6], 40, 0], [41, [1.0, hy + .7, 4.6], [2.0, hy + .45, -.6], 38, 0], [48.5, [.7, hy + .9, 5.0], [2.3, hy + 1.35, -1.2], 44, 0]]));
  c.go((function* () { yield 1.2; yield* c.caption('A body is made of trillions of cells.', 2.8); yield* c.caption('Every one of them has a job.', 2.5); yield .6; yield* c.caption('Well. Almost every one.', 2.2); })());
  yield 11.6; // the pod stirs
  c.go(c.tween(.9, k => home.rotation.z = Math.sin(k * 22) * .05 * (1 - k))); sound.squish(.3); yield 1.2; c.go(c.tween(.7, k => home.rotation.z = Math.sin(k * 22) * .08 * (1 - k))); sound.squish(.4);
  bit.pose('hold', 60).emote('shut'); yield* c.tween(.8, k => bp.y = top - .55 + k * .62); // hook and eyes rise over the rim
  yield .45; bit.emote('wonder').look(new V(-2, hy + 3, 4)); bit.glow = .8; yield 1.1; bit.look(new V(2.5, hy + 2.2, 5)); yield .9; bit.look(new V(0, hy + 1.2, 6)); yield .5;
  bit.emote('strain').pose('tuck', 140).squash(-3.5); yield .32; sound.pop(); bit.pose('up', 160).emote('joy').squash(5); const land = [.0, 3.45], ly = fl(...land) + .62, y0 = bp.y;
  M.specks.burst(new V(0, top + .3, 1.5), 26, '#ffd9a0', 2.4, .16, 1.2); yield* c.tween(.62, k => { bp.set(land[0], y0 + (ly - y0) * k + Math.sin(k * Math.PI) * 1.15, H[2] + (land[1] - H[2]) * k); bit.obj.rotation.x = k * Math.PI * 2; }, t => t);
  bit.obj.rotation.x = 0; bit.squash(-8).pose('splat', 200).emote('shock'); sound.squish(.6); c.cam.shake = .12; M.specks.burst(new V(bp.x, bp.y - .5, bp.z), 18, '#ffb080', 1.6, .12, .8); yield .7;
  bit.pose('hands').emote('wonder').look(new V(bp.x, bp.y - .15, bp.z + .75)); yield 1.5; bit.emote('happy'); bit.pose('flex'); sound.ui(); yield .9; bit.pose('hands'); yield .7;
  // job one: rolling like the red cells
  bit.emote('calm'); const R = 8, ds = new THREE.Object3D(); M.roll.count = R; c.go(c.tween(7.5, k => { for (let i = 0; i < R; i++) { const x = -9 + k * 20 - i * 1.35, z = 1.9 + Math.sin(i * 2.4) * .28 - .45, y = (fl(Math.max(-8, Math.min(8, x)), z)) + .43; ds.position.set(x, y, z); ds.rotation.set(Math.PI / 2, 0, -x / .43, 'ZXY'); ds.scale.setScalar(.46); ds.updateMatrix(); M.roll.setMatrixAt(i, ds.matrix); } M.roll.instanceMatrix.needsUpdate = true; }, t => t)); bit.look(new V(-5, hy, 1.7)); yield 1.5; bit.look(new V(2, hy, 1.7)); bit.emote('wonder'); yield 1.0;
  bit.emote('strain').pose('tuck', 160); yield .5; const x0 = bp.x; yield* c.tween(.75, k => { bp.x = x0 + k * .9; bp.y = ly + Math.sin(k * Math.PI) * .12; bit.obj.rotation.z = -k * Math.PI * 1.45; }, t => t); bit.squash(-6).pose('splat', 180).emote('shock'); sound.squish(.5); yield .8; yield* c.tween(.45, k => bit.obj.rotation.z = -Math.PI * 1.45 * (1 - k) - Math.PI * 2 * k); bit.obj.rotation.z = 0; bit.pose('idle').emote('worry'); yield .5;
  // job two: sticking to a wall like a platelet
  dot.obj.visible = true; const wall = new V(2.75, 0, -.35), wy = hy + .75; dot.emote('joy').look(null); dot.obj.rotation.set(0, -.5, 0); c.go((function* () { yield* c.tween(.55, k => dot.obj.position.set(-4 + (wall.x + 4 + .55) * k, wy + .5 + Math.sin(k * 3.14) * 1.1, 3 + (wall.z - 3.12) * k), t => t); dot.squash(-6); sound.squish(.35); yield 1.6; dot.look(bit); yield 3.6; dot.emote('happy'); yield* c.tween(.6, k => dot.obj.position.set(wall.x + .55 + k * 7, wy + .5 + k * 3, wall.z - .12 + k * 2), t => t); dot.obj.visible = false; })());
  bit.look(dot); yield 1.0; bit.emote('happy'); yield .5; bit.pose('push').emote('strain'); const p0 = bp.clone(), p1 = new V(1.95, hy + .75, -.55); yield* c.tween(.5, k => { bp.lerpVectors(p0, p1, k); bp.y += Math.sin(k * Math.PI) * .7; bit.obj.rotation.y = 2.75 * k; }, t => t); bit.squash(-5); bit.pose('splat', 140); sound.squish(.5); yield .8;
  bit.emote('worry'); yield* c.tween(1.5, k => { bp.y = p1.y - k * (p1.y - (fl(p1.x, p1.z) + .60)); }); bit.squash(-3); yield .3; yield* c.tween(.5, k => { bit.obj.rotation.y = 2.75 + (6.283 - .15 - 2.75) * k; }); bit.obj.rotation.y = -.15; bit.pose('sit').emote('sad').look(new V(bp.x - .3, bp.y - .6, bp.z + 2)); bp.y -= .1; bit.glow = .5; yield 1.1;
  yield* c.say('bit', bit, 'So… what do I do?', { sec: 1.9, gap: .5 });
  // ---------------- 0.2 : the wall opens an eye
  sound.mode = 'still'; gran.emote('tired'); c.kill(cam); const G = new V(gp[0], gy, gp[2]), gh = gran.headPos(new V()), T = (dx, dy, dz) => [gh.x + dx, gh.y + dy, gh.z + dz]; gh.y += .82;
  yield* c.say('gran', gran, 'You could start by getting off my foot.', { sec: 2.5 });
  bit.emote('shock').squash(5).look(gran); sound.pop(); c.cam.shake = .1; const q0 = bp.clone(), q1 = new V(1.0, fl(1.0, 3.3) + .60, 3.3); c.go(c.tween(.55, k => { bp.lerpVectors(q0, q1, k); bp.y += Math.sin(k * Math.PI) * .9; bit.obj.rotation.y = -.15 + (2.83 + .15) * k; }, t => t)); bit.pose('flail', 160); gran.emote('calm').look(bit);
  c.go(c.track([[0, [-.6, q1.y + .5, 7.6], [2.1, gh.y - 1.0, -1], 40, 0], [6.5, [-.4, q1.y + .7, 7.2], [2.1, gh.y - .9, -1], 38, 0]])); yield .55; bit.squash(-4); yield* c.say('bit', bit, 'AAH! The wall talks!', { sec: 1.7 }); bit.pose('tuck'); gran.emote('wry');
  yield* c.say('gran', gran, 'The wall is a stem cell, dear. Everybody calls me Gran.', { sec: 3.1 });
  c.go(c.track([[0, T(-1.4, -.2, 5.0), T(0, -.1, 0), 34, 0], [5, T(-1.1, -.1, 4.6), T(0, -.05, 0), 32, 0]])); gran.emote('soft').pose('open', 40); yield* c.say('gran', gran, 'I made half the cells you can see from here. I believe I made you.', { sec: 3.4 });
  const bs = (dx, dy, dz) => [q1.x + dx, q1.y + dy, q1.z + dz], hd = bit.obj; c.go(c.track([[0, bs(1.35, .4, -1.9), bs(0, .18, 0), 38, 0], [5.5, bs(1.15, .3, -1.75), bs(0, .2, 0), 36, 0]])); bit.emote('joy').pose('up'); bit.glow = 1; yield* c.say('bit', bit, 'Then you know what I’m FOR!', { sec: 1.9 });
  gran.emote('wry').pose('idle', 40); yield* c.say('gran', gran, 'What does your tag say?', { sec: 1.7 });
  bit.emote('wonder').pose('hands').look(new V(H[0], hy, H[2])); const tg = [H[0], hy + .2 - .3 * S, H[2] + 1.12 * S]; c.go(c.track([[0, [tg[0] - .5, tg[1] + .25, tg[2] + 1.7], tg, 34, 0], [3.4, [tg[0] - .25, tg[1] + .1, tg[2] + 1.25], tg, 32, 0]])); bit.obj.visible = false; yield* c.say('bit', bit, 'It says “B”… and then it’s torn.', { sec: 2.4 }); yield .3; bit.obj.visible = true;
  c.go(c.track([[0, bs(.95, .3, -1.8), bs(0, .2, 0), 34, 0], [7.5, bs(.75, .25, -1.5), bs(0, .22, 0), 32, 0]])); bit.look(gran).emote('worry').pose('shrug'); yield* c.say('bit', bit, 'B… something. Bit? I’m… Bit.', { sec: 2.5, gap: .15 });
  gran.emote('soft'); yield* c.say('gran', gran, 'Bit of what?', { sec: 1.4, gap: .6 }); bit.emote('sad').pose('idle'); bit.glow = .5; yield* c.say('bit', bit, 'I was hoping you’d know.', { sec: 2, gap: .5 });
  c.go(c.track([[0, T(-.9, -.35, 4.0), T(0, -.1, 0), 34, 0], [9, T(-.5, -.25, 3.5), T(0, -.05, 0), 32, 0]])); gran.emote('wonder'); yield* c.say('gran', gran, 'And that thing on your head. What does it do?', { sec: 2.6 });
  yield* c.say('bit', bit, 'I don’t know that either!', { sec: 1.6 }); gran.emote('happy').pose('open', 40); yield* c.say('gran', gran, 'Good. Two questions. That’s plenty to be going on with.', { sec: 3 });
  c.go(c.track([[0, [-1.0, q1.y + .8, 7.4], [1.9, gh.y - 1.0, -.9], 42, 0], [12, [-1.8, q1.y + 1.5, 9.6], [1.4, gh.y - 1.2, -1], 44, .03]])); gran.emote('soft'); yield* c.say('gran', gran, 'Nobody ever found their job sitting in here. Go and try some on.', { sec: 3.2 });
  bit.emote('wonder').pose('idle'); bit.glow = .9; yield* c.say('bit', bit, 'Go where?', { sec: 1.2 }); gran.emote('happy'); yield* c.say('gran', gran, 'Everywhere, dear. It’s all connected.', { sec: 2.1, gap: .1 });
  // the river takes Bit
  sound.mode = 'river'; sound.boom(); sound.rush(.8, .4); c.cam.shake = .22; c.go(c.tween(2, k => M.wind = k)); bit.look(new V(-1, q1.y + 1, 14)).emote('worry').pose('flail', 120); yield .5; yield* c.say('bit', bit, 'Is it windy in here, or is that—', { sec: 1.6, gap: 0 });
  sound.rush(1, .9); bit.emote('shock'); const r0 = bp.clone(); c.cam.shake = .35; c.go(c.tween(1.5, k => { bp.set(r0.x - 2.6 * k, r0.y + 1.3 * k + Math.sin(k * 6) * .2, r0.z + 17 * k * k); bit.obj.rotation.set(k * 9, 1, k * 7); }, t => t)); c.go(c.say('bit', bit, 'WAAAAAH!', { sec: 1.5 })); yield 1.7; bit.obj.visible = false; bit.obj.rotation.set(0, 0, 0); c.go(c.tween(1.4, k => M.wind = 1 - k)); sound.rush(.2, 0); sound.mode = 'still';
  c.go(c.track([[0, T(-.6, -.2, 4.4), T(0, -.05, 0), 34, 0], [5, T(-.4, -.1, 3.7), T(0, 0, 0), 30, 0]])); gran.look(new V(-1, gh.y - .5, 12)).emote('soft').pose('idle', 30); yield .9; yield* c.say('gran', gran, 'Go on, little one. Go and meet everybody.', { sec: 3.2, gap: .4 });
  yield* c.tween(.8, k => film.u.fade.value = k);
}
